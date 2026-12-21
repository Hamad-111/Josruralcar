import { readJsonBody, sendJson } from '../lib/stripe-helpers.js';
import { sendBookingConfirmationEmail } from '../lib/email-helpers.js';

export function createSendBookingEmailHandler(deps = {}) {
  const sendEmail = deps.sendBookingConfirmationEmail || sendBookingConfirmationEmail;

  return async function handler(req, res) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    try {
      const body = await readJsonBody(req);
      const booking = body?.booking && typeof body.booking === 'object' ? body.booking : body;

      if (!booking || (!booking.pickup && !booking.dropoff && !booking.ref && !booking.bookingRef)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Missing booking details (ref, pickup, dropoff).'
        });
      }

      const result = await sendEmail(booking, deps);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Booking confirmation email error:', err);
      return sendJson(res, 500, {
        ok: false,
        error: err.message || 'Failed to send booking confirmation email.'
      });
    }
  };
}

export default createSendBookingEmailHandler();
