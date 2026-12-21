/**
 * Generates a shareable Payment Link for a customer booking.
 * - When STRIPE_SECRET_KEY (sk_ or rk_) is configured: creates a real single-use Stripe Payment Link
 *   (with dynamic payment methods — no payment_method_types — and full booking metadata so the
 *   Stripe webhook automatically emails both booking@josruralcar.com and admin@josruralcars.com).
 * - Always also returns a branded shareable website Payment Link URL (?pay_link=1&...#pay-link)
 *   that works in both live mode and local test sandbox mode.
 */
import {
  getStripeSecretKey,
  getStripeMode,
  readJsonBody,
  sendJson,
  stripeApiRequest
} from '../lib/stripe-helpers.js';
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

export function buildBrandedPaymentLinkUrl(baseUrl, details) {
  const params = new URLSearchParams();
  params.set('pay_link', '1');
  if (details.provider) params.set('gateway', details.provider);
  if (details.bookingRef) params.set('ref', details.bookingRef);
  if (details.amountGbp) params.set('amount', Number(details.amountGbp).toFixed(2));
  if (details.vehicleName) params.set('vehicle', details.vehicleName);
  if (details.pickup) params.set('pickup', details.pickup);
  if (details.dropoff) params.set('dropoff', details.dropoff);
  if (details.date) params.set('date', details.date);
  if (details.time) params.set('time', details.time);
  if (details.customerName) params.set('name', details.customerName);
  if (details.customerEmail) params.set('email', details.customerEmail);
  if (details.customerPhone) params.set('phone', details.customerPhone);
  if (details.passengers) params.set('passengers', String(details.passengers));
  return `${baseUrl}/?${params.toString()}#pay-link`;
}

export function createPaymentLinkHandler(deps = {}) {
  const stripeReq = deps.stripeApiRequest || stripeApiRequest;
  const sumupReq = deps.sumupApiRequest || sumupApiRequest;
  const envObj = deps.env;

  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    try {
      const body = await readJsonBody(req);
      const amountGbp = Number(body.amountGbp ?? body.amount ?? 0);
      if (!Number.isFinite(amountGbp) || amountGbp <= 0) {
        return sendJson(res, 400, { ok: false, error: 'Invalid payment amount.' });
      }

      const bookingRef = String(body.bookingRef || body.ref || `#JR-${Math.floor(1000 + Math.random() * 9000)}`).trim();
      const vehicleName = String(body.vehicleName || body.vehicle || '4 Seater').trim();
      const pickup = String(body.pickup || 'Central Bedfordshire').trim();
      const dropoff = String(body.dropoff || 'UK Airport Terminal').trim();
      const date = String(body.date || '').trim();
      const time = String(body.time || '').trim();
      const customerName = String(body.customerName || body.customer_name || 'Customer').trim();
      const customerEmail = String(body.customerEmail || body.customer_email || '').trim();
      const customerPhone = String(body.customerPhone || body.customer_phone || '').trim();
      const passengers = String(body.passengers || '2').trim();
      const amountPence = Math.round(amountGbp * 100);
      const baseUrl = resolveBaseUrl(req, body.origin);
      const activeEnv = envObj || process.env;
      const recipients = getBookingNotificationRecipients(activeEnv);
      const requestedProvider = String(body.provider || body.gateway || '').trim().toLowerCase();

      const sumupReady = isSumUpApiConfigured(activeEnv);
      const sumupStaticLink = getSumUpStaticPaymentLink(activeEnv);
      const stripeKey = getStripeSecretKey(activeEnv);
      const effectiveProvider = requestedProvider === 'stripe'
        ? 'stripe'
        : requestedProvider === 'sumup'
          ? 'sumup'
          : (sumupReady || sumupStaticLink)
            ? 'sumup'
            : stripeKey
              ? 'stripe'
              : 'sumup';

      const brandedLinkUrl = buildBrandedPaymentLinkUrl(baseUrl, {
        provider: effectiveProvider,
        bookingRef,
        amountGbp,
        vehicleName,
        pickup,
        dropoff,
        date,
        time,
        customerName,
        customerEmail,
        customerPhone,
        passengers
      });

      // SumUp Hosted Checkout Payment Link (preferred when SumUp is selected or configured)
      if (effectiveProvider === 'sumup') {
        if (sumupReady) {
          const apiKey = getSumUpApiKey(activeEnv);
          const merchantCode = getSumUpMerchantCode(activeEnv);
          const payToEmail = getSumUpPayToEmail(activeEnv);
          const cleanRef = bookingRef.replace(/[^A-Za-z0-9_-]/g, '');
          const checkoutReference = `${cleanRef}-${Date.now()}`.slice(0, 64);
          const refEncoded = encodeURIComponent(bookingRef);
          const payload = {
            amount: Number(amountGbp.toFixed(2)),
            currency: 'GBP',
            checkout_reference: checkoutReference,
            description: `Jo's Rural Cars ${bookingRef}: ${pickup} -> ${dropoff} (${vehicleName})`.slice(0, 250),
            redirect_url: `${baseUrl}/?sumup_status=return&ref=${refEncoded}&via=payment_link#pay-link`,
            return_url: `${baseUrl}/api/sumup-webhook`,
            hosted_checkout: { enabled: true }
          };
          if (merchantCode) payload.merchant_code = merchantCode;
          else if (payToEmail) payload.pay_to_email = payToEmail;

          const checkout = await sumupReq(apiKey, 'checkouts', 'POST', payload);
          return sendJson(res, 200, {
            ok: true,
            provider: 'sumup',
            mode: getSumUpMode(activeEnv),
            configured: true,
            paymentLinkId: checkout.id,
            checkoutId: checkout.id,
            paymentLinkUrl: checkout.hosted_checkout_url || brandedLinkUrl,
            sumupPaymentLinkUrl: checkout.hosted_checkout_url || null,
            brandedLinkUrl,
            bookingRef,
            amountGbp: Number(amountGbp.toFixed(2)),
            amountPence,
            currency: 'gbp',
            recipients
          });
        }

        if (sumupStaticLink) {
          return sendJson(res, 200, {
            ok: true,
            provider: 'sumup',
            mode: 'static_link',
            configured: true,
            paymentLinkId: `sumup_static_${bookingRef.replace(/[^A-Za-z0-9_-]/g, '')}`,
            paymentLinkUrl: sumupStaticLink,
            sumupPaymentLinkUrl: sumupStaticLink,
            brandedLinkUrl,
            bookingRef,
            amountGbp: Number(amountGbp.toFixed(2)),
            amountPence,
            currency: 'gbp',
            recipients
          });
        }

        return sendJson(res, 200, {
          ok: true,
          provider: 'sumup',
          mode: 'local_test_sandbox',
          configured: false,
          paymentLinkId: `sumup_plink_local_${bookingRef.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
          paymentLinkUrl: brandedLinkUrl,
          brandedLinkUrl,
          sumupPaymentLinkUrl: null,
          bookingRef,
          amountGbp: Number(amountGbp.toFixed(2)),
          amountPence,
          currency: 'gbp',
          recipients
        });
      }

      const secretKey = stripeKey;
      const mode = getStripeMode(activeEnv);

      if (!secretKey) {
        return sendJson(res, 200, {
          ok: true,
          provider: 'stripe',
          mode: 'local_test_sandbox',
          configured: false,
          paymentLinkId: `plink_local_${bookingRef.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
          paymentLinkUrl: brandedLinkUrl,
          brandedLinkUrl,
          stripePaymentLinkUrl: null,
          bookingRef,
          amountGbp: Number(amountGbp.toFixed(2)),
          amountPence,
          currency: 'gbp',
          recipients
        });
      }

      // Create Product -> Price -> single-use Stripe Payment Link (dynamic payment methods; no payment_method_types)
      const product = await stripeReq(secretKey, 'products', 'POST', {
        name: `Jo's Rural Cars — ${vehicleName} (${bookingRef})`,
        description: `${pickup} → ${dropoff}${date ? ` (${date}${time ? ` ${time}` : ''})` : ''}`
      });

      const price = await stripeReq(secretKey, 'prices', 'POST', {
        currency: 'gbp',
        unit_amount: String(amountPence),
        product: product.id
      });

      const refEncoded = encodeURIComponent(bookingRef);
      const paymentLink = await stripeReq(secretKey, 'payment_links', 'POST', {
        'line_items[0][price]': price.id,
        'line_items[0][quantity]': '1',
        billing_address_collection: 'auto',
        'phone_number_collection[enabled]': 'true',
        'restrictions[completed_sessions][limit]': '1',
        'after_completion[type]': 'redirect',
        'after_completion[redirect][url]': `${baseUrl}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}&ref=${refEncoded}&via=payment_link#payment`,
        'metadata[booking_ref]': bookingRef,
        'metadata[payment_via]': 'payment_link',
        'metadata[pickup]': pickup.slice(0, 450),
        'metadata[dropoff]': dropoff.slice(0, 450),
        'metadata[date]': date.slice(0, 100),
        'metadata[time]': time.slice(0, 50),
        'metadata[vehicle]': vehicleName.slice(0, 200),
        'metadata[customer_name]': customerName.slice(0, 200),
        'metadata[customer_email]': customerEmail.slice(0, 200),
        'metadata[customer_phone]': customerPhone.slice(0, 60),
        'metadata[passengers]': passengers.slice(0, 40)
      });

      return sendJson(res, 200, {
        ok: true,
        mode,
        configured: true,
        paymentLinkId: paymentLink.id,
        paymentLinkUrl: paymentLink.url,
        stripePaymentLinkUrl: paymentLink.url,
        brandedLinkUrl,
        bookingRef,
        amountGbp: Number(amountGbp.toFixed(2)),
        amountPence,
        currency: 'gbp',
        recipients
      });
    } catch (err) {
      console.error('Create Payment Link error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Unable to generate payment link.'
      });
    }
  };
}

export default createPaymentLinkHandler();
