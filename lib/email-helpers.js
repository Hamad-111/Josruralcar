/**
 * Booking Email Confirmation Helpers for Jo's Rural Cars.
 * Sends formatted booking confirmation emails to BOTH booking@josruralcar.com
 * and admin@josruralcars.com via SMTP (Microsoft 365 / Hostinger / Gmail)
 * with optional Resend API fallback.
 */
import nodemailer from 'nodemailer';

export const DEFAULT_BOOKING_EMAIL = 'booking@josruralcar.com';
export const DEFAULT_ADMIN_EMAIL = 'admin@josruralcars.com';
export const DEFAULT_ADMIN_BOOKING_EMAIL = DEFAULT_BOOKING_EMAIL;
export const DEPARTMENT_EMAILS = {
  booking: 'booking@josruralcar.com',
  admin: 'admin@josruralcars.com',
  info: 'info@josruralcar.com',
  accounts: 'accounts@josruralcar.com',
  complaint: 'complaint@josruralcar.com'
};

const sentRefsCache = new Set();

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getBookingNotificationRecipients(env = process.env) {
  const rawList = [];
  const pushEmails = (val) => {
    String(val || '')
      .split(/[,;\s]+/)
      .map(s => s.trim())
      .filter(s => s && s.includes('@'))
      .forEach(s => rawList.push(s));
  };

  pushEmails(env.BOOKING_EMAIL || DEFAULT_BOOKING_EMAIL);
  pushEmails(env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL);
  if (env.ADMIN_BOOKING_EMAIL) {
    pushEmails(env.ADMIN_BOOKING_EMAIL);
  }

  const seen = new Set();
  const deduped = [];
  for (const addr of rawList) {
    const key = addr.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(addr);
    }
  }
  return deduped.length > 0 ? deduped : [DEFAULT_BOOKING_EMAIL, DEFAULT_ADMIN_EMAIL];
}

export function getAdminBookingEmail(env = process.env) {
  return getBookingNotificationRecipients(env).join(', ');
}

export function getEmailConfig(env = process.env) {
  const recipients = getBookingNotificationRecipients(env);
  const adminTo = recipients.join(', ');
  const smtpHost = String(env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(env.SMTP_PORT || (smtpHost.toLowerCase().includes('office365') ? 587 : 465));
  const isGmailHost = smtpHost.toLowerCase().includes('gmail.com');
  const gmailUser = isGmailHost
    ? String(env.GMAIL_USER || env.SMTP_USER || '').trim()
    : String(env.SMTP_USER || env.GMAIL_USER || '').trim();
  const rawPass = isGmailHost
    ? String(env.GMAIL_APP_PASSWORD || env.SMTP_PASS || '').trim()
    : String(env.SMTP_PASS || env.GMAIL_APP_PASSWORD || '').trim();
  // Strip spaces only for Google's 16-char App Password format on smtp.gmail.com
  const gmailPass = isGmailHost ? rawPass.replace(/\s+/g, '') : rawPass;
  const resendApiKey = String(env.RESEND_API_KEY || '').trim();
  const fromEmail = String(env.EMAIL_FROM || gmailUser || recipients[0] || DEFAULT_BOOKING_EMAIL).trim();

  const isPlaceholder = (v) =>
    !v || v.includes('your_') || v.includes('app_password_here') || v.includes('example.com');

  if (!isPlaceholder(gmailUser) && !isPlaceholder(gmailPass)) {
    return {
      provider: 'gmail_smtp',
      configured: true,
      recipients,
      adminTo,
      fromEmail,
      gmailUser,
      gmailPass,
      smtpHost,
      smtpPort
    };
  }

  if (!isPlaceholder(resendApiKey) && resendApiKey.startsWith('re_')) {
    return {
      provider: 'resend',
      configured: true,
      recipients,
      adminTo,
      fromEmail,
      resendApiKey
    };
  }

  return {
    provider: 'unconfigured',
    configured: false,
    recipients,
    adminTo,
    fromEmail
  };
}

export function normalizeBookingPayload(raw = {}) {
  const amountNum = Number(raw.amount ?? raw.amountGbp ?? 0);
  const specialRequests = Array.isArray(raw.special_requests)
    ? raw.special_requests.filter(Boolean).join(', ')
    : String(raw.special_requests || '').trim();

  return {
    ref: String(raw.ref || raw.bookingRef || raw.booking_ref || 'N/A').trim(),
    customer_name: String(raw.customer_name || raw.customerName || 'Guest Passenger').trim(),
    customer_email: String(raw.customer_email || raw.customerEmail || '').trim(),
    customer_phone: String(raw.customer_phone || raw.customerPhone || 'Not provided').trim(),
    pickup: String(raw.pickup || 'Not specified').trim(),
    dropoff: String(raw.dropoff || 'Not specified').trim(),
    date: String(raw.date || 'Not specified').trim(),
    time: String(raw.time || 'Not specified').trim(),
    passengers: raw.passengers || 2,
    luggage: raw.luggage ?? 2,
    vehicle: String(raw.vehicle || raw.vehicleName || 'Executive Saloon').trim(),
    amount: Number.isFinite(amountNum) ? amountNum : 0,
    status: String(raw.status || 'Confirmed').trim(),
    payment_status: String(raw.payment_status || raw.paymentStatus || 'Confirmed').trim(),
    payment_method: String(raw.payment_method || raw.paymentMethod || 'Online Booking').trim(),
    assigned_driver: String(raw.assigned_driver || raw.assignedDriver || 'To Be Assigned by Booking Desk').trim(),
    flight_number: String(raw.flight_number || raw.flightNumber || '').trim(),
    special_requests: specialRequests,
    admin_notes: String(raw.admin_notes || raw.notes || '').trim(),
    source: String(raw.source || 'josruralcars.co.uk').trim()
  };
}

export function buildBookingEmailContent(rawBooking) {
  const b = normalizeBookingPayload(rawBooking);
  const amountFormatted = `£${b.amount.toFixed(2)}`;
  const subject = `🚕 Booking Confirmation ${b.ref} — ${b.pickup} → ${b.dropoff} (${amountFormatted})`;

  const textLines = [
    "JO'S RURAL CARS — NEW BOOKING CONFIRMATION",
    '==================================================',
    `Booking Ref:      ${b.ref}`,
    `Status:           ${b.status}`,
    `Payment:          ${b.payment_status} (${b.payment_method})`,
    `Total Fare:       ${amountFormatted}`,
    '',
    'JOURNEY DETAILS',
    `Pickup:           ${b.pickup}`,
    `Drop-off:         ${b.dropoff}`,
    `Date & Time:      ${b.date} at ${b.time}`,
    `Vehicle:          ${b.vehicle}`,
    `Passengers:       ${b.passengers} | Luggage: ${b.luggage}`,
    `Assigned Driver:  ${b.assigned_driver}`,
    b.flight_number ? `Flight Number:    ${b.flight_number}` : null,
    b.special_requests ? `Special Requests: ${b.special_requests}` : null,
    b.admin_notes ? `Passenger Notes:  ${b.admin_notes}` : null,
    '',
    'PASSENGER CONTACT',
    `Name:             ${b.customer_name}`,
    `Phone:            ${b.customer_phone}`,
    `Email:            ${b.customer_email || 'Not provided'}`,
    `Source:           ${b.source}`,
    '',
    'Open Booking Control Center: https://www.josruralcars.co.uk/#admin',
    'Customer Landlines: 01767 601-601 | 01462 677-677',
    'Emails: booking@josruralcar.com | info@josruralcar.com | accounts@josruralcar.com | complaint@josruralcar.com'
  ].filter(Boolean);

  const telClean = b.customer_phone.replace(/[^+\d]/g, '');
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
    <tr>
      <td style="background:#0b162c;padding:24px 28px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#fde68a;font-weight:700;">Jo's Rural Cars — Dispatch Confirmation</div>
        <h1 style="margin:6px 0 0;font-size:22px;color:#ffffff;">New Booking Confirmed: ${escapeHtml(b.ref)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:20px;">
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#475569;">Total Fare</td>
            <td align="right" style="padding:4px 0;font-size:20px;font-weight:800;color:#0b162c;">${escapeHtml(amountFormatted)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#475569;">Payment Status</td>
            <td align="right" style="padding:4px 0;font-size:14px;font-weight:700;color:#15803d;">${escapeHtml(b.payment_status)} (${escapeHtml(b.payment_method)})</td>
          </tr>
        </table>

        <h2 style="margin:0 0 10px;font-size:15px;color:#0b162c;text-transform:uppercase;letter-spacing:0.6px;">Journey Details</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:14px;margin-bottom:20px;">
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;width:36%;">Pickup</td><td style="font-weight:700;">${escapeHtml(b.pickup)}</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Drop-off</td><td style="font-weight:700;">${escapeHtml(b.dropoff)}</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Date &amp; Time</td><td style="font-weight:700;">${escapeHtml(b.date)} at ${escapeHtml(b.time)}</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Vehicle</td><td>${escapeHtml(b.vehicle)}</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Passengers / Bags</td><td>${escapeHtml(b.passengers)} passengers &bull; ${escapeHtml(b.luggage)} luggage</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Assigned Driver</td><td>${escapeHtml(b.assigned_driver)}</td></tr>
          ${b.flight_number ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Flight Number</td><td style="font-weight:700;">${escapeHtml(b.flight_number)}</td></tr>` : ''}
          ${b.special_requests ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Special Requests</td><td>${escapeHtml(b.special_requests)}</td></tr>` : ''}
          ${b.admin_notes ? `<tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Notes</td><td>${escapeHtml(b.admin_notes)}</td></tr>` : ''}
        </table>

        <h2 style="margin:0 0 10px;font-size:15px;color:#0b162c;text-transform:uppercase;letter-spacing:0.6px;">Passenger Details</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:14px;margin-bottom:22px;">
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;width:36%;">Name</td><td style="font-weight:700;">${escapeHtml(b.customer_name)}</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Phone</td><td>${telClean ? `<a href="tel:${escapeHtml(telClean)}" style="color:#1d4ed8;font-weight:700;text-decoration:none;">${escapeHtml(b.customer_phone)}</a>` : escapeHtml(b.customer_phone)}</td></tr>
          <tr style="border-bottom:1px solid #e2e8f0;"><td style="color:#475569;">Email</td><td>${b.customer_email ? `<a href="mailto:${escapeHtml(b.customer_email)}" style="color:#1d4ed8;text-decoration:none;">${escapeHtml(b.customer_email)}</a>` : 'Not provided'}</td></tr>
          <tr><td style="color:#475569;">Booking Source</td><td>${escapeHtml(b.source)}</td></tr>
        </table>

        <div style="text-align:center;">
          <a href="https://www.josruralcars.co.uk/#admin" style="display:inline-block;background:#d4a437;color:#0b162c;font-weight:800;text-decoration:none;padding:12px 24px;border-radius:10px;font-size:14px;">Open Dispatch Control Center</a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="background:#f8fafc;padding:14px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
        Jo's Rural Cars &bull; <a href="https://www.google.com/maps/search/?api=1&amp;query=The+White+House%2C+23+Clifton+Road%2C+Shefford%2C+SG17+5AF%2C+UK" style="color:#0b162c;text-decoration:underline;">The White House, 23 Clifton Road, Shefford, SG17 5AF</a> &bull; 01767 601-601 | 01462 677-677<br />
        Bookings: booking@josruralcar.com &bull; Info: info@josruralcar.com &bull; Accounts: accounts@josruralcar.com &bull; Complaints: complaint@josruralcar.com
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    booking: b,
    subject,
    text: textLines.join('\n'),
    html
  };
}

export async function sendBookingConfirmationEmail(rawBooking, deps = {}) {
  const env = deps.env || process.env;
  const cfg = getEmailConfig(env);
  const { booking, subject, text, html } = buildBookingEmailContent(rawBooking);

  const dedupeKey = `${booking.ref}:${booking.payment_status}`;
  if (!deps.skipDedupe && booking.ref && booking.ref !== 'N/A' && sentRefsCache.has(dedupeKey)) {
    return {
      ok: true,
      sent: false,
      deduplicated: true,
      configured: cfg.configured,
      provider: cfg.provider,
      recipient: cfg.adminTo,
      recipients: cfg.recipients,
      bookingRef: booking.ref
    };
  }

  if (!cfg.configured) {
    return {
      ok: true,
      sent: false,
      configured: false,
      provider: 'unconfigured',
      recipient: cfg.adminTo,
      recipients: cfg.recipients,
      bookingRef: booking.ref,
      reason: 'Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS (or GMAIL_USER / GMAIL_APP_PASSWORD or RESEND_API_KEY) in Vercel Environment Variables to enable live email delivery to booking@josruralcar.com and admin@josruralcars.com.'
    };
  }

  const replyTo = booking.customer_email && booking.customer_email.includes('@')
    ? booking.customer_email
    : undefined;

  if (cfg.provider === 'gmail_smtp') {
    const createTransport = deps.createTransport || nodemailer.createTransport;
    const transporter = createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpPort === 465,
      ...(cfg.smtpPort === 587 ? { requireTLS: true } : {}),
      auth: {
        user: cfg.gmailUser,
        pass: cfg.gmailPass
      }
    });

    const info = await transporter.sendMail({
      from: `"Jo's Rural Cars Bookings" <${cfg.fromEmail}>`,
      to: cfg.adminTo,
      replyTo,
      subject,
      text,
      html
    });

    if (booking.ref && booking.ref !== 'N/A') sentRefsCache.add(dedupeKey);
    return {
      ok: true,
      sent: true,
      configured: true,
      provider: 'gmail_smtp',
      recipient: cfg.adminTo,
      recipients: cfg.recipients,
      bookingRef: booking.ref,
      messageId: info?.messageId || null
    };
  }

  // Resend API fallback
  const fetchImpl = deps.fetch || globalThis.fetch;
  const resp = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.resendApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: `Jo's Rural Cars Bookings <${cfg.fromEmail}>`,
      to: cfg.recipients,
      reply_to: replyTo,
      subject,
      text,
      html
    })
  });
  const payload = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(payload?.message || `Resend API error (${resp.status})`);
  }

  if (booking.ref && booking.ref !== 'N/A') sentRefsCache.add(dedupeKey);
  return {
    ok: true,
    sent: true,
    configured: true,
    provider: 'resend',
    recipient: cfg.adminTo,
    recipients: cfg.recipients,
    bookingRef: booking.ref,
    messageId: payload?.id || null
  };
}
