import {
  getStripeWebhookSecret,
  readRawBody,
  sendJson,
  verifyStripeWebhookSignature
} from '../lib/stripe-helpers.js';
import {
  fetchPayments,
  insertNotification,
  insertPayment,
  updateBooking
} from '../supabase.js';
import { sendBookingConfirmationEmail } from '../lib/email-helpers.js';

export const config = {
  api: {
    bodyParser: false
  }
};

function extractBookingRef(session) {
  if (!session || typeof session !== 'object') return null;
  if (session.client_reference_id) return String(session.client_reference_id).trim();
  if (session.metadata?.booking_ref) return String(session.metadata.booking_ref).trim();
  if (session.success_url) {
    try {
      const parsed = new URL(session.success_url);
      const ref = parsed.searchParams.get('ref');
      if (ref) return ref.trim();
    } catch (err) {}
  }
  return null;
}

export function createWebhookHandler(deps = {}) {
  const db = {
    updateBooking: deps.updateBooking || updateBooking,
    fetchPayments: deps.fetchPayments || fetchPayments,
    insertPayment: deps.insertPayment || insertPayment,
    insertNotification: deps.insertNotification || (deps.insertPayment ? async () => ({ success: true }) : insertNotification),
    sendBookingConfirmationEmail: deps.sendBookingConfirmationEmail || sendBookingConfirmationEmail
  };

  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    const webhookSecret = getStripeWebhookSecret();
    if (!webhookSecret) {
      return sendJson(res, 503, {
        ok: false,
        error: 'STRIPE_WEBHOOK_SECRET is not configured on the server.'
      });
    }

    let event;
    try {
      const rawBody = await readRawBody(req);
      const signature = req.headers?.['stripe-signature'];
      verifyStripeWebhookSignature(rawBody, signature, webhookSecret);
      event = JSON.parse(rawBody.toString('utf8'));
    } catch (err) {
      console.error('Stripe webhook verification failed:', err.message);
      return sendJson(res, 400, {
        ok: false,
        error: err.message || 'Webhook signature verification failed.'
      });
    }

    const eventType = event?.type;
    const session = event?.data?.object;
    const bookingRef = extractBookingRef(session);

    try {
      if (
        eventType === 'checkout.session.completed' ||
        eventType === 'checkout.session.async_payment_succeeded'
      ) {
        if (!session || session.payment_status === 'unpaid') {
          return sendJson(res, 200, {
            ok: true,
            received: true,
            eventType,
            bookingRef,
            fulfilled: false,
            reason: 'payment_status_unpaid'
          });
        }

        let bookingUpdated = false;
        let paymentRecorded = false;
        let emailNotified = false;

        const effectiveRef = bookingRef || `STRIPE-${String(session.id || Date.now()).slice(-8)}`;
        const updateRes = bookingRef
          ? await db.updateBooking(bookingRef, {
              payment_status: 'Paid',
              payment_method: 'Stripe Checkout'
            })
          : { success: false, data: [] };
        bookingUpdated = Boolean(updateRes?.success && Array.isArray(updateRes.data) && updateRes.data.length > 0);

        const existingPayments = await db.fetchPayments(effectiveRef);
        const alreadyPaid = Array.isArray(existingPayments) && existingPayments.some((p) => ['paid', 'confirmed'].includes(String(p.status || '').toLowerCase()));
        if (!alreadyPaid) {
          const isPaymentLink = Boolean(session.payment_link || session.metadata?.payment_via === 'payment_link');
          const payMethodLabel = isPaymentLink ? 'Stripe Payment Link' : 'Stripe Checkout';
          const amountGbp = Number(session.amount_total || 0) / 100;
          const customerName = session.customer_details?.name || session.metadata?.customer_name || 'Online Passenger';
          const updatedRow = Array.isArray(updateRes?.data) && updateRes.data[0] ? updateRes.data[0] : {};
          const routeStr = updatedRow.pickup && updatedRow.dropoff
            ? `${updatedRow.pickup} → ${updatedRow.dropoff}`
            : (session.metadata?.pickup && session.metadata?.dropoff
              ? `${session.metadata.pickup} → ${session.metadata.dropoff}`
              : payMethodLabel);
          const paymentRes = await db.insertPayment({
            booking_ref: effectiveRef,
            customer_name: customerName,
            customer_email: session.customer_details?.email || session.customer_email || session.metadata?.customer_email || '',
            amount: amountGbp,
            currency: String(session.currency || 'gbp').toUpperCase(),
            status: 'Paid',
            method: payMethodLabel,
            payment_method: payMethodLabel,
            route: routeStr,
            notes: `Verified via Stripe Webhook (${session.id || eventType})`
          });
          paymentRecorded = Boolean(paymentRes?.success);

          try {
            await db.insertNotification({
              ntf_id: `STRIPE-${Date.now().toString().slice(-6)}`,
              title: `💳 Stripe Payment Received (${effectiveRef})`,
              message: `${customerName} paid £${amountGbp.toFixed(2)} via ${payMethodLabel} (${routeStr})`,
              time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
              type: 'payment',
              read: false
            });
          } catch (_) {}

          // Send booking confirmation email to BOTH booking@josruralcar.com & admin@josruralcars.com
          try {
            const emailRes = await db.sendBookingConfirmationEmail({
              ...updatedRow,
              ref: effectiveRef,
              customer_name: updatedRow.customer_name || session.customer_details?.name || session.metadata?.customer_name || 'Online Passenger',
              customer_email: updatedRow.customer_email || session.customer_details?.email || session.customer_email || session.metadata?.customer_email || '',
              customer_phone: updatedRow.customer_phone || session.customer_details?.phone || session.metadata?.customer_phone || 'Not provided',
              pickup: updatedRow.pickup || session.metadata?.pickup || 'See Booking Dashboard',
              dropoff: updatedRow.dropoff || session.metadata?.dropoff || 'See Booking Dashboard',
              date: updatedRow.date || session.metadata?.date || 'Confirmed',
              time: updatedRow.time || session.metadata?.time || '',
              passengers: updatedRow.passengers || session.metadata?.passengers || 2,
              vehicle: updatedRow.vehicle || session.metadata?.vehicle || '4 Seater',
              amount: amountGbp || updatedRow.amount || 0,
              status: 'Confirmed',
              payment_status: 'Paid',
              payment_method: `${payMethodLabel} (Webhook)`,
              source: isPaymentLink ? 'Stripe Payment Link (Webhook)' : 'Stripe Webhook'
            });
            emailNotified = Boolean(emailRes?.sent);
          } catch (emailErr) {
            console.warn('Webhook booking & admin email confirmation failed (non-blocking):', emailErr.message);
          }
        }

        return sendJson(res, 200, {
          ok: true,
          received: true,
          eventType,
          sessionId: session.id || null,
          bookingRef,
          fulfilled: true,
          bookingUpdated,
          paymentRecorded,
          emailNotified
        });
      }

      if (eventType === 'checkout.session.async_payment_failed') {
        let bookingUpdated = false;
        if (bookingRef) {
          const updateRes = await db.updateBooking(bookingRef, {
            payment_status: 'Failed'
          });
          bookingUpdated = Boolean(updateRes?.success && Array.isArray(updateRes.data) && updateRes.data.length > 0);
        }

        return sendJson(res, 200, {
          ok: true,
          received: true,
          eventType,
          sessionId: session?.id || null,
          bookingRef,
          fulfilled: false,
          bookingUpdated
        });
      }

      return sendJson(res, 200, {
        ok: true,
        received: true,
        ignored: true,
        eventType
      });
    } catch (err) {
      console.error('Stripe webhook processing error:', err);
      return sendJson(res, 500, {
        ok: false,
        error: err.message || 'Webhook processing error.'
      });
    }
  };
}

export default createWebhookHandler();

