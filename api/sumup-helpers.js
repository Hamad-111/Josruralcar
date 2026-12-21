/**
 * Shared SumUp REST API & configuration helpers for Vercel Serverless Functions
 * and Vite dev middleware.
 * Official API docs: https://developer.sumup.com/api/checkouts
 */
import { sendJson } from './stripe-helpers.js';

export const SUMUP_API_BASE = 'https://api.sumup.com/v0.1';

export function getSumUpApiKey(env = process.env) {
  const raw = String(env.SUMUP_API_KEY || process.env.SUMUP_API_KEY || '').trim();
  if (!raw || raw.includes('your_sumup') || raw.includes('api_key_here')) {
    return null;
  }
  return raw;
}

export function getSumUpMerchantCode(env = process.env) {
  const raw = String(env.SUMUP_MERCHANT_CODE || process.env.SUMUP_MERCHANT_CODE || '').trim();
  if (!raw || raw.includes('your_merchant') || raw.includes('MCXXXXXX')) {
    return null;
  }
  return raw;
}

export function getSumUpPayToEmail(env = process.env) {
  const raw = String(env.SUMUP_PAY_TO_EMAIL || process.env.SUMUP_PAY_TO_EMAIL || '').trim();
  if (!raw || !raw.includes('@') || raw.includes('example.com')) {
    return null;
  }
  return raw;
}

export function getSumUpStaticPaymentLink(env = process.env) {
  const raw = String(env.SUMUP_PAYMENT_LINK_URL || process.env.SUMUP_PAYMENT_LINK_URL || '').trim();
  if (!raw || !/^https:\/\/[a-z0-9.-]*sumup\.[a-z]+\//i.test(raw)) {
    return null;
  }
  return raw;
}

export function getSumUpMode(env = process.env) {
  const apiKey = getSumUpApiKey(env);
  const merchantCode = getSumUpMerchantCode(env);
  const payToEmail = getSumUpPayToEmail(env);
  if (apiKey && (merchantCode || payToEmail)) {
    return apiKey.startsWith('sup_sk_test_') ? 'test' : 'live';
  }
  if (getSumUpStaticPaymentLink(env)) {
    return 'static_link';
  }
  return 'local_test_sandbox';
}

export function isSumUpApiConfigured(env = process.env) {
  return Boolean(getSumUpApiKey(env) && (getSumUpMerchantCode(env) || getSumUpPayToEmail(env)));
}

export function extractBookingRefFromSumUpRef(checkoutRef) {
  const raw = String(checkoutRef || '').trim();
  if (!raw) return null;
  const match = raw.match(/(#?JRC?-[A-Za-z0-9-]+)/i);
  if (match) {
    const clean = match[1].replace(/-\d{6,}$/, '');
    return clean.startsWith('#') ? clean : `#${clean}`;
  }
  const stripped = raw.replace(/-\d{6,}$/, '');
  return stripped.startsWith('#') ? stripped : `#${stripped}`;
}

export async function sumupApiRequest(apiKey, endpoint, method = 'GET', bodyObj = null, fetchImpl = globalThis.fetch) {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: 'application/json'
  };
  let body;
  if (method !== 'GET' && bodyObj !== null) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(bodyObj);
  }

  const response = await fetchImpl(`${SUMUP_API_BASE}/${endpoint.replace(/^\/+/, '')}`, {
    method,
    headers,
    body
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (_) {
    data = { raw: text };
  }

  if (!response.ok) {
    const errMsg = data?.message || data?.error_message || data?.detail || `SumUp API error (${response.status})`;
    const error = new Error(errMsg);
    error.statusCode = response.status;
    error.payload = data;
    throw error;
  }
  return data;
}

export { sendJson };
