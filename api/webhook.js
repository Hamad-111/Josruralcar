import {
  getStripeWebhookSecret,
  readRawBody,
  sendJson,
  verifyStripeWebhookSignature
} from './stripe-helpers.js';
import {
  fetchPayments,
  insertPayment,
  updateBooking
} from '../supabase.js';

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
    insertPayment: deps.insertPayment || insertPayment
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

        if (bookingRef) {
          const updateRes = await db.updateBooking(bookingRef, {
            payment_status: 'Paid',
            payment_method: 'Stripe Checkout'
          });
          bookingUpdated = Boolean(updateRes?.success && Array.isArray(updateRes.data) && updateRes.data.length > 0);

          const existingPayments = await db.fetchPayments(bookingRef);
          const alreadyPaid = Array.isArray(existingPayments) && existingPayments.some((p) => p.status === 'Paid');
          if (!alreadyPaid) {
            const amountGbp = Number(session.amount_total || 0) / 100;
            const paymentRes = await db.insertPayment({
              booking_ref: bookingRef,
              customer_email: session.customer_details?.email || session.customer_email || '',
              amount: amountGbp,
              currency: String(session.currency || 'gbp').toUpperCase(),
              status: 'Paid',
              payment_method: 'Stripe Checkout'
            });
            paymentRecorded = Boolean(paymentRes?.success);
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
          paymentRecorded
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

