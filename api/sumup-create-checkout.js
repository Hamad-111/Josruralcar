/**
 * Creates a SumUp Hosted Checkout session (POST https://api.sumup.com/v0.1/checkouts)
 * with hosted_checkout.enabled = true.
 * Returns a hosted_checkout_url usable both for immediate checkout redirect AND as a shareable SumUp Payment Link.
 */
import { readJsonBody, sendJson } from '../lib/stripe-helpers.js';
import {
  getSumUpApiKey,
  getSumUpMerchantCode,
  getSumUpMode,
  getSumUpPayToEmail,
  getSumUpStaticPaymentLink,
  isSumUpApiConfigured,
  sumupApiRequest
} from '../lib/sumup-helpers.js';
import { getBookingNotificationRecipients } from '../lib/email-helpers.js';

function resolveBaseUrl(req, bodyOrigin) {
  const candidate = bodyOrigin || req.headers?.origin || '';
  if (/^https?:\/\/[^/]+/i.test(candidate)) {
    return candidate.replace(/\/$/, '');
  }
  const host = req.headers?.host || 'localhost:5173';
  const proto = host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https';
  return `${proto}://${host}`;
}

export function createSumUpCheckoutHandler(deps = {}) {
  const sumupReq = deps.sumupApiRequest || sumupApiRequest;

  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    try {
      const env = deps.env || process.env;
      const body = await readJsonBody(req);
      const amountGbp = Number(body.amountGbp ?? body.amount ?? 0);
      if (!Number.isFinite(amountGbp) || amountGbp <= 0) {
        return sendJson(res, 400, { ok: false, error: 'Invalid booking fare amount.' });
      }

      const bookingRef = String(body.bookingRef || body.ref || `#JR-${Math.floor(1000 + Math.random() * 9000)}`).trim();
      const vehicleName = String(body.vehicleName || body.vehicle || '4 Seater').trim();
      const pickup = String(body.pickup || 'Central Bedfordshire').trim();
      const dropoff = String(body.dropoff || 'UK Airport Terminal').trim();
      const date = String(body.date || '').trim();
      const time = String(body.time || '').trim();
      const paymentVia = String(body.paymentVia || 'sumup_checkout').trim();
      const baseUrl = resolveBaseUrl(req, body.origin);
      const recipients = getBookingNotificationRecipients(env);

      // Unique checkout_reference (<= 64 chars) preserving bookingRef for webhook reconciliation
      const cleanRef = bookingRef.replace(/[^A-Za-z0-9_-]/g, '');
      const checkoutReference = `${cleanRef}-${Date.now()}`.slice(0, 64);
      const refEncoded = encodeURIComponent(bookingRef);
      const returnHash = paymentVia === 'payment_link' ? 'pay-link' : 'payment';

      const apiConfigured = isSumUpApiConfigured(env);
      const staticLink = getSumUpStaticPaymentLink(env);
      const mode = getSumUpMode(env);

      if (!apiConfigured) {
        const localId = `sumup_local_${cleanRef}_${Date.now()}`;
        return sendJson(res, 200, {
          ok: true,
          provider: 'sumup',
          mode,
          configured: false,
          checkoutId: localId,
          checkoutReference,
          bookingRef,
          amountGbp: Number(amountGbp.toFixed(2)),
          currency: 'GBP',
          hostedCheckoutUrl: staticLink || null,
          staticPaymentLinkUrl: staticLink || null,
          recipients,
          message: staticLink
            ? 'Using configured SumUp Payment Link URL.'
            : 'SumUp Test Mode ready. Add SUMUP_API_KEY and SUMUP_MERCHANT_CODE in Vercel Environment Variables for live SumUp Hosted Checkout.'
        });
      }

      const apiKey = getSumUpApiKey(env);
      const merchantCode = getSumUpMerchantCode(env);
      const payToEmail = getSumUpPayToEmail(env);

      const description = `Jo's Rural Cars ${bookingRef}: ${pickup} -> ${dropoff} (${vehicleName}${date ? `, ${date}${time ? ` ${time}` : ''}` : ''})`.slice(0, 250);

      const payload = {
        amount: Number(amountGbp.toFixed(2)),
        currency: 'GBP',
        checkout_reference: checkoutReference,
        description,
        redirect_url: `${baseUrl}/?sumup_status=return&ref=${refEncoded}&via=${encodeURIComponent(paymentVia)}#${returnHash}`,
        return_url: `${baseUrl}/api/sumup-webhook`,
        hosted_checkout: {
          enabled: true
        }
      };

      if (merchantCode) {
        payload.merchant_code = merchantCode;
      } else if (payToEmail) {
        payload.pay_to_email = payToEmail;
      }

      const checkout = await sumupReq(apiKey, 'checkouts', 'POST', payload);

      return sendJson(res, 200, {
        ok: true,
        provider: 'sumup',
        mode,
        configured: true,
        checkoutId: checkout.id,
        checkoutReference: checkout.checkout_reference || checkoutReference,
        status: checkout.status || 'PENDING',
        hostedCheckoutUrl: checkout.hosted_checkout_url || null,
        validUntil: checkout.valid_until || null,
        bookingRef,
        amountGbp: Number(amountGbp.toFixed(2)),
        currency: 'GBP',
        recipients
      });
    } catch (err) {
      console.error('SumUp Create Checkout error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Unable to create SumUp checkout session.'
      });
    }
  };
}

export default createSumUpCheckoutHandler();
