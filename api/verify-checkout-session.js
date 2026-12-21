import {
  getStripeSecretKey,
  getStripeMode,
  sendJson,
  stripeApiRequest
} from '../lib/stripe-helpers.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const sessionId = String(reqUrl.searchParams.get('session_id') || '').trim();
    if (!sessionId) {
      return sendJson(res, 400, { ok: false, error: 'Missing session_id parameter.' });
    }

    if (sessionId.startsWith('cs_test_local_')) {
      return sendJson(res, 200, {
        ok: true,
        mode: 'local_test_sandbox',
        paid: true,
        paymentStatus: 'paid',
        status: 'complete',
        sessionId,
        paymentMethodLabel: 'Stripe Test Mode (Card •••• 4242)'
      });
    }

    const secretKey = getStripeSecretKey();
    if (!secretKey) {
      return sendJson(res, 503, {
        ok: false,
        error: 'STRIPE_SECRET_KEY is not configured on the server.'
      });
    }

    const session = await stripeApiRequest(
      secretKey,
      `checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent.payment_method`,
      'GET'
    );

    const card = session.payment_intent?.payment_method?.card;
    const brand = card?.brand ? card.brand.toUpperCase() : 'Card';
    const last4 = card?.last4 || '';
    const paymentMethodLabel = last4
      ? `Stripe ${brand} •••• ${last4}`
      : `Stripe Checkout (${getStripeMode() === 'live' ? 'Live' : 'Test Mode'})`;

    return sendJson(res, 200, {
      ok: true,
      mode: getStripeMode(),
      paid: session.payment_status === 'paid',
      paymentStatus: session.payment_status,
      status: session.status,
      sessionId: session.id,
      amountTotalGbp: Number(session.amount_total || 0) / 100,
      currency: String(session.currency || 'gbp').toUpperCase(),
      paymentIntentId: session.payment_intent?.id || session.payment_intent || null,
      paymentMethodLabel,
      metadata: session.metadata || {}
    });
  } catch (err) {
    console.error('Stripe Verify Session error:', err);
    return sendJson(res, err.statusCode || 500, {
      ok: false,
      error: err.message || 'Unable to verify Stripe Checkout session.'
    });
  }
}

