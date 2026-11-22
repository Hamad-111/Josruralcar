import {
  getStripeSecretKey,
  getStripeMode,
  readJsonBody,
  sendJson,
  stripeApiRequest
} from './stripe-helpers.js';

function resolveBaseUrl(req, bodyOrigin) {
  const candidate = bodyOrigin || req.headers?.origin || '';
  if (/^https?:\/\/[^/]+/i.test(candidate)) {
    return candidate.replace(/\/$/, '');
  }
  const host = req.headers?.host || 'localhost:5173';
  const proto = host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https';
  return `${proto}://${host}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody(req);
    const amountGbp = Number(body.amountGbp || 0);
    if (!Number.isFinite(amountGbp) || amountGbp <= 0) {
      return sendJson(res, 400, { ok: false, error: 'Invalid booking fare amount.' });
    }

    const bookingRef = String(body.bookingRef || `#JR-${Math.floor(1000 + Math.random() * 9000)}`);
    const vehicleName = String(body.vehicleName || 'Executive Chauffeur Transfer');
    const pickup = String(body.pickup || 'Gloucestershire');
    const dropoff = String(body.dropoff || 'UK Airport Terminal');
    const date = String(body.date || '');
    const time = String(body.time || '');
    const customerEmail = String(body.customerEmail || '').trim();
    const amountPence = Math.round(amountGbp * 100);
    const baseUrl = resolveBaseUrl(req, body.origin);

    const secretKey = getStripeSecretKey();
    const mode = getStripeMode();

    if (!secretKey) {
      return sendJson(res, 200, {
        ok: true,
        mode: 'local_test_sandbox',
        configured: false,
        sessionId: `cs_test_local_${bookingRef.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
        bookingRef,
        amountPence,
        currency: 'gbp',
        message: 'Stripe Test Sandbox ready. Add STRIPE_SECRET_KEY=sk_test_... to .env or Vercel to redirect to checkout.stripe.com.'
      });
    }

    const refEncoded = encodeURIComponent(bookingRef);
    const sessionParams = {
      ui_mode: 'hosted_page',
      mode: 'payment',
      billing_address_collection: 'auto',
      'phone_number_collection[enabled]': 'true',
      'automatic_tax[enabled]': 'false',
      allow_promotion_codes: 'false',
      submit_type: 'auto',
      'saved_payment_method_options[payment_method_save]': 'enabled',
      integration_identifier: 'hosted_web_0001',
      origin_context: 'web',
      success_url: `${baseUrl}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}&ref=${refEncoded}#payment`,
      cancel_url: `${baseUrl}/?stripe_status=cancelled&ref=${refEncoded}#payment`,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'gbp',
      'line_items[0][price_data][unit_amount]': String(amountPence),
      'line_items[0][price_data][product_data][name]': `Jo's Rural Cars — ${vehicleName}`,
      'line_items[0][price_data][product_data][description]': `${pickup} → ${dropoff}${date ? ` (${date}${time ? ` ${time}` : ''})` : ''}`
    };

    if (sessionParams.mode === 'payment') {
      sessionParams.customer_creation = 'always';
    }
    if (sessionParams.mode === 'subscription') {
      sessionParams.payment_method_collection = 'always';
    }

    const session = await stripeApiRequest(secretKey, 'checkout/sessions', 'POST', sessionParams);

    return sendJson(res, 200, {
      ok: true,
      mode,
      configured: true,
      sessionId: session.id,
      url: session.url,
      bookingRef
    });
  } catch (err) {
    console.error('Stripe Checkout Session error:', err);
    return sendJson(res, err.statusCode || 500, {
      ok: false,
      error: err.message || 'Unable to create Stripe Checkout session.'
    });
  }
}
