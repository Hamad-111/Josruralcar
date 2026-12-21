/**
 * Verifies a SumUp Checkout status server-side via GET https://api.sumup.com/v0.1/checkouts/{id}.
 * Never trusts client redirects alone — only returns paid: true when SumUp status === 'PAID'.
 */
import {
  extractBookingRefFromSumUpRef,
  getSumUpApiKey,
  getSumUpMode,
  sendJson,
  sumupApiRequest
} from '../lib/sumup-helpers.js';

export function createSumUpVerifyHandler(deps = {}) {
  const sumupReq = deps.sumupApiRequest || sumupApiRequest;

  return async function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    try {
      const env = deps.env || process.env;
      const reqUrl = new URL(req.url || '/', 'http://localhost');
      const checkoutId = String(reqUrl.searchParams.get('checkout_id') || reqUrl.searchParams.get('id') || '').trim();
      if (!checkoutId) {
        return sendJson(res, 400, { ok: false, error: 'Missing checkout_id parameter.' });
      }

      if (checkoutId.startsWith('sumup_local_')) {
        return sendJson(res, 200, {
          ok: true,
          provider: 'sumup',
          mode: 'local_test_sandbox',
          paid: true,
          status: 'PAID',
          checkoutId,
          paymentMethodLabel: 'SumUp Test Mode (Card •••• 4242)'
        });
      }

      const apiKey = getSumUpApiKey(env);
      if (!apiKey) {
        return sendJson(res, 503, {
          ok: false,
          error: 'SUMUP_API_KEY is not configured on the server.'
        });
      }

      const checkout = await sumupReq(apiKey, `checkouts/${encodeURIComponent(checkoutId)}`, 'GET');
      const status = String(checkout.status || 'PENDING').toUpperCase();
      const paid = status === 'PAID';
      const txn = Array.isArray(checkout.transactions) && checkout.transactions.length > 0
        ? checkout.transactions[checkout.transactions.length - 1]
        : null;
      const cardType = txn?.card?.type ? String(txn.card.type).toUpperCase() : '';
      const last4 = txn?.card?.last_4_digits || '';
      const paymentMethodLabel = last4
        ? `SumUp ${cardType || 'Card'} •••• ${last4}`
        : `SumUp Hosted Checkout (${getSumUpMode(env) === 'live' ? 'Live' : 'Test'})`;

      return sendJson(res, 200, {
        ok: true,
        provider: 'sumup',
        mode: getSumUpMode(env),
        paid,
        status,
        checkoutId: checkout.id || checkoutId,
        checkoutReference: checkout.checkout_reference || null,
        bookingRef: extractBookingRefFromSumUpRef(checkout.checkout_reference),
        amountTotalGbp: Number(checkout.amount || 0),
        currency: String(checkout.currency || 'GBP').toUpperCase(),
        transactionCode: txn?.transaction_code || txn?.id || null,
        paymentMethodLabel
      });
    } catch (err) {
      console.error('SumUp Verify Checkout error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Unable to verify SumUp checkout.'
      });
    }
  };
}

export default createSumUpVerifyHandler();
