import { defineConfig, loadEnv } from 'vite';
import stripeConfigHandler from './api/stripe-config.js';
import createCheckoutSessionHandler from './api/create-checkout-session.js';
import verifyCheckoutSessionHandler from './api/verify-checkout-session.js';
import webhookHandler from './api/webhook.js';
import sendBookingEmailHandler from './api/send-booking-email.js';
import createPaymentLinkHandler from './api/create-payment-link.js';

function createStripeDevMiddlewarePlugin() {
  return {
    name: 'stripe-dev-api-middleware',
    configureServer(server) {
      const env = loadEnv(server.config.mode || 'development', process.cwd(), '');
      for (const key of [
        'STRIPE_SECRET_KEY',
        'VITE_STRIPE_PUBLISHABLE_KEY',
        'STRIPE_WEBHOOK_SECRET',
        'BOOKING_EMAIL',
        'ADMIN_EMAIL',
        'ADMIN_BOOKING_EMAIL',
        'GMAIL_USER',
        'GMAIL_APP_PASSWORD',
        'SMTP_HOST',
        'SMTP_PORT',
        'SMTP_USER',
        'SMTP_PASS',
        'RESEND_API_KEY',
        'EMAIL_FROM'
      ]) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use('/api/stripe-config', (req, res) => {
        stripeConfigHandler(req, res);
      });
      server.middlewares.use('/api/create-checkout-session', (req, res) => {
        createCheckoutSessionHandler(req, res);
      });
      server.middlewares.use('/api/verify-checkout-session', (req, res) => {
        verifyCheckoutSessionHandler(req, res);
      });
      server.middlewares.use('/api/webhook', (req, res) => {
        webhookHandler(req, res);
      });
      server.middlewares.use('/api/send-booking-email', (req, res) => {
        sendBookingEmailHandler(req, res);
      });
      server.middlewares.use('/api/create-payment-link', (req, res) => {
        createPaymentLinkHandler(req, res);
      });
    }
  };
}

export default defineConfig({
  plugins: [createStripeDevMiddlewarePlugin()],
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  server: {
    port: 5173,
    host: true,
    open: false
  }
});
