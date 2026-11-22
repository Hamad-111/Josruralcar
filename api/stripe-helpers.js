/**
 * Shared Stripe REST API & request helpers for Vercel Serverless Functions and Vite dev middleware.
 */
import crypto from 'node:crypto';

export function getStripeSecretKey(env = process.env) {
  const raw = String(env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY || '').trim();
  if (!raw || raw.includes('your_key_here') || raw.includes('your_secret_key_here') || (!raw.startsWith('sk_') && !raw.startsWith('rk_'))) {
    return null;
  }
  return raw;
}

export function getStripeWebhookSecret(env = process.env) {
  const raw = String(env.STRIPE_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!raw || raw.includes('your_webhook_secret_here') || !raw.startsWith('whsec_')) {
    return null;
  }
  return raw;
}

export function getStripeMode(env = process.env) {
  const secretKey = getStripeSecretKey(env);
  if (!secretKey) return 'local_test_sandbox';
  return secretKey.startsWith('sk_live_') || secretKey.startsWith('rk_live_') ? 'live' : 'test';
}

export function sendJson(res, statusCode, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readRawBody(req) {
  if (Buffer.isBuffer(req.rawBody)) {
    return req.rawBody;
  }
  if (typeof req.rawBody === 'string') {
    return Buffer.from(req.rawBody, 'utf8');
  }
  if (Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return Buffer.from(req.body, 'utf8');
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk);
  }
  return Buffer.concat(chunks);
}

/**
 * Verifies a Stripe-Signature header against the raw request body using HMAC-SHA256.
 */
export function verifyStripeWebhookSignature(
  rawBody,
  signatureHeader,
  webhookSecret,
  toleranceSeconds = 300,
  nowSeconds = Math.floor(Date.now() / 1000)
) {
  if (!signatureHeader || typeof signatureHeader !== 'string') {
    throw new Error('Missing Stripe-Signature header.');
  }
  if (!webhookSecret) {
    throw new Error('Missing Stripe webhook signing secret.');
  }

  const parts = signatureHeader.split(',').map((part) => part.trim());
  let timestamp = null;
  const v1Signatures = [];

  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key === 't') {
      timestamp = Number(val);
    } else if (key === 'v1' && val) {
      v1Signatures.push(val);
    }
  }

  if (!Number.isFinite(timestamp) || v1Signatures.length === 0) {
    throw new Error('Invalid Stripe-Signature header format.');
  }

  if (toleranceSeconds > 0 && Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    throw new Error('Stripe webhook timestamp outside tolerance window.');
  }

  const payloadText = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody || '');
  const expectedHex = crypto
    .createHmac('sha256', webhookSecret)
    .update(`${timestamp}.${payloadText}`, 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  const matched = v1Signatures.some((sig) => {
    if (!/^[0-9a-f]+$/i.test(sig)) return false;
    const actualBuf = Buffer.from(sig, 'hex');
    return actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf);
  });

  if (!matched) {
    throw new Error('Stripe webhook signature verification failed.');
  }

  return { timestamp };
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export async function stripeApiRequest(secretKey, endpoint, method = 'GET', paramsObj = null) {
  const headers = {
    Authorization: `Bearer ${secretKey}`
  };
  let body;
  if (method !== 'GET' && paramsObj) {
    const form = new URLSearchParams();
    Object.entries(paramsObj).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        form.append(key, String(val));
      }
    });
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = form.toString();
  }

  const response = await fetch(`https://api.stripe.com/v1/${endpoint}`, {
    method,
    headers,
    body
  });
  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.message || `Stripe API error (${response.status})`;
    const error = new Error(errMsg);
    error.statusCode = response.status;
    throw error;
  }
  return data;
}

