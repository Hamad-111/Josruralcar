import { defineConfig, loadEnv } from 'vite';
import stripeConfigHandler from './api/stripe-config.js';
import createCheckoutSessionHandler from './api/create-checkout-session.js';
import verifyCheckoutSessionHandler from './api/verify-checkout-session.js';
import webhookHandler from './api/webhook.js';

function createStripeDevMiddlewarePlugin() {
  return {
    name: 'stripe-dev-api-middleware',
    configureServer(server) {
      const env = loadEnv(server.config.mode || 'development', process.cwd(), '');
      if (env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY) {
        process.env.STRIPE_SECRET_KEY = env.STRIPE_SECRET_KEY;
      }
      if (env.VITE_STRIPE_PUBLISHABLE_KEY && !process.env.VITE_STRIPE_PUBLISHABLE_KEY) {
        process.env.VITE_STRIPE_PUBLISHABLE_KEY = env.VITE_STRIPE_PUBLISHABLE_KEY;
      }
      if (env.STRIPE_WEBHOOK_SECRET && !process.env.STRIPE_WEBHOOK_SECRET) {
        process.env.STRIPE_WEBHOOK_SECRET = env.STRIPE_WEBHOOK_SECRET;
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
