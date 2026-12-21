import { getStripeMode } from '../lib/stripe-helpers.js';

export default async function handler(req, res) {
  const mode = getStripeMode();
  return sendResponse(res, {
    ok: true,
    mode,
    configured: mode !== 'local_test_sandbox',
    publishableKeyConfigured: Boolean(process.env.VITE_STRIPE_PUBLISHABLE_KEY || process.env.STRIPE_PUBLISHABLE_KEY)
  });
}

function sendResponse(res, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(200).json(payload);
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

