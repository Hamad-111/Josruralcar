/**
 * SumUp Webhook Handler (POST /api/sumup-webhook)
 * Receives CHECKOUT_STATUS_CHANGED alerts from SumUp, strictly verifies checkout status
 * via GET https://api.sumup.com/v0.1/checkouts/{id}, updates Supabase, and automatically
 * sends confirmation emails to BOTH booking@josruralcar.com and admin@josruralcars.com.
 */
import { readJsonBody, sendJson } from '../lib/stripe-helpers.js';
import {
  extractBookingRefFromSumUpRef,
  getSumUpApiKey,
  sumupApiRequest
} from '../lib/sumup-helpers.js';
import {
  fetchPayments,
  insertNotification,
  insertPayment,
  updateBooking
} from '../supabase.js';
import { sendBookingConfirmationEmail } from '../lib/email-helpers.js';

export function createSumUpWebhookHandler(deps = {}) {
  const sumupReq = deps.sumupApiRequest || sumupApiRequest;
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

    try {
      const env = deps.env || process.env;
      const body = await readJsonBody(req);
      const checkoutId = String(body?.id || '').trim();
      const eventType = String(body?.event_type || 'CHECKOUT_STATUS_CHANGED').trim();

      if (!checkoutId) {
        return sendJson(res, 400, { ok: false, error: 'Missing SumUp checkout id in webhook payload.' });
      }

      const apiKey = getSumUpApiKey(env);
      if (!apiKey) {
        return sendJson(res, 503, { ok: false, error: 'SUMUP_API_KEY is not configured on the server.' });
      }

      // Always verify authoritative checkout status directly from SumUp API
      const checkout = await sumupReq(apiKey, `checkouts/${encodeURIComponent(checkoutId)}`, 'GET');
      const status = String(checkout.status || 'PENDING').toUpperCase();
      const bookingRef = extractBookingRefFromSumUpRef(checkout.checkout_reference);

      if (status !== 'PAID') {
        if (status === 'FAILED' && bookingRef) {
          await db.updateBooking(bookingRef, { payment_status: 'Failed' });
        }
        return sendJson(res, 200, {
          ok: true,
          received: true,
          eventType,
          checkoutId,
          bookingRef,
          status,
          fulfilled: false
        });
      }

      let bookingUpdated = false;
      let paymentRecorded = false;
      let emailNotified = false;

      const effectiveRef = bookingRef || `SUMUP-${checkoutId.slice(-8)}`;
      const updateRes = bookingRef
        ? await db.updateBooking(bookingRef, {
            payment_status: 'Paid',
            payment_method: 'SumUp Hosted Checkout'
          })
        : { success: false, data: [] };
      bookingUpdated = Boolean(updateRes?.success && Array.isArray(updateRes.data) && updateRes.data.length > 0);

      const existingPayments = await db.fetchPayments(effectiveRef);
      const alreadyPaid = Array.isArray(existingPayments) && existingPayments.some(p => ['paid', 'confirmed'].includes(String(p.status || '').toLowerCase()));

      if (!alreadyPaid) {
        const updatedRow = Array.isArray(updateRes?.data) && updateRes.data[0] ? updateRes.data[0] : {};
        const amountGbp = Number(checkout.amount || updatedRow.amount || 0);
        const txn = Array.isArray(checkout.transactions) && checkout.transactions.length > 0
          ? checkout.transactions[checkout.transactions.length - 1]
          : null;
        const routeStr = updatedRow.pickup && updatedRow.dropoff
          ? `${updatedRow.pickup} → ${updatedRow.dropoff}`
          : (checkout.description || 'SumUp Hosted Payment');
        const paymentRes = await db.insertPayment({
          txn_id: txn?.transaction_code ? `SUMUP-${txn.transaction_code}` : undefined,
          booking_ref: effectiveRef,
          customer_name: updatedRow.customer_name || 'Online Passenger',
          customer_email: updatedRow.customer_email || '',
          amount: amountGbp,
          currency: String(checkout.currency || 'GBP').toUpperCase(),
          status: 'Paid',
          method: 'SumUp Hosted Checkout',
          payment_method: 'SumUp Hosted Checkout',
          route: routeStr,
          notes: `Verified via SumUp Webhook (Checkout ${checkoutId})`
        });
        paymentRecorded = Boolean(paymentRes?.success);

        try {
          await db.insertNotification({
            ntf_id: `SUMUP-${Date.now().toString().slice(-6)}`,
            title: `💳 SumUp Payment Received (${effectiveRef})`,
            message: `${updatedRow.customer_name || 'Passenger'} paid £${amountGbp.toFixed(2)} via SumUp (${routeStr})`,
            time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
            type: 'payment',
            read: false
          });
        } catch (_) {}

        // Automatically email BOTH booking@josruralcar.com & admin@josruralcars.com
        try {
          const emailRes = await db.sendBookingConfirmationEmail({
            ...updatedRow,
            ref: effectiveRef,
            customer_name: updatedRow.customer_name || 'Online Passenger',
            customer_email: updatedRow.customer_email || '',
            customer_phone: updatedRow.customer_phone || 'Not provided',
            pickup: updatedRow.pickup || checkout.description || 'See Booking Dashboard',
            dropoff: updatedRow.dropoff || 'See Booking Dashboard',
            date: updatedRow.date || 'Confirmed',
            time: updatedRow.time || '',
            vehicle: updatedRow.vehicle || '4 Seater',
            amount: amountGbp,
            status: 'Confirmed',
            payment_status: 'Paid',
            payment_method: 'SumUp Hosted Checkout (Webhook)',
            source: 'SumUp Webhook'
          });
          emailNotified = Boolean(emailRes?.sent);
        } catch (emailErr) {
          console.warn('SumUp webhook booking+admin email failed (non-blocking):', emailErr.message);
        }
      }

      return sendJson(res, 200, {
        ok: true,
        received: true,
        eventType,
        checkoutId,
        bookingRef,
        status: 'PAID',
        fulfilled: true,
        bookingUpdated,
        paymentRecorded,
        emailNotified
      });
    } catch (err) {
      console.error('SumUp webhook processing error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'SumUp webhook processing error.'
      });
    }
  };
}

export default createSumUpWebhookHandler();
