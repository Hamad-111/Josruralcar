import {
  getSumUpMerchantCode,
  getSumUpMode,
  getSumUpStaticPaymentLink,
  isSumUpApiConfigured,
  sendJson
} from './sumup-helpers.js';
import { getBookingNotificationRecipients } from './email-helpers.js';

export function createSumUpConfigHandler(deps = {}) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }
    const env = deps.env || process.env;
    const configured = isSumUpApiConfigured(env);
    const staticPaymentLinkUrl = getSumUpStaticPaymentLink(env);
    const mode = getSumUpMode(env);

    return sendJson(res, 200, {
      ok: true,
      provider: 'sumup',
      configured,
      mode,
      merchantCodeSet: Boolean(getSumUpMerchantCode(env)),
      hasStaticLink: Boolean(staticPaymentLinkUrl),
      staticPaymentLinkUrl,
      recipients: getBookingNotificationRecipients(env)
    });
  };
}

export default createSumUpConfigHandler();
