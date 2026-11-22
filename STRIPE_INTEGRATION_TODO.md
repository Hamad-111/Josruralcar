# Stripe Checkout Integration Checklist (`Jos_Rural_Car`)

**Integration Scenario Detected:** Scenario A (Existing Checkout Session call found in [`api/create-checkout-session.js`](api/create-checkout-session.js))

> **Rule 10 (`ui_mode` version note):** This project does not install the `stripe` Node SDK in [`package.json`](package.json); instead it calls the Stripe REST API directly in [`api/stripe-helpers.js`](api/stripe-helpers.js). Per configuration rules, `ui_mode` has been defaulted to `hosted_page` (for Stripe SDK `>= 21.0.0`). If calling Stripe API versions or SDKs `< 21.0.0` returns an invalid enum error for `ui_mode`, change `ui_mode` in [`api/create-checkout-session.js`](api/create-checkout-session.js) from `'hosted_page'` to `'hosted'`.

---

## Values to Replace

All `sample_only` parameters inside [`api/create-checkout-session.js`](api/create-checkout-session.js) (`mode`, `success_url`, `cancel_url`, and dynamic GBP `line_items` using `price_data`) already use real booking values and were preserved without placeholders.

The only remaining placeholder values are the API keys in [`.env.example`](.env.example) / your local `.env` and Vercel Environment Variables:

**Files containing environment placeholders:**
- [`.env.example`](.env.example)

| Variable / Field | Current Value | What to Set |
|-----------------|---------------|-------------|
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_your_publishable_key_here` | Your Stripe Publishable Key from [Stripe API Keys](https://dashboard.stripe.com/test/apikeys) (`pk_test_...` for testing, `pk_live_...` for production). Keep the `VITE_` prefix because this repo uses Vite. |
| `STRIPE_SECRET_KEY` | `sk_test_your_secret_key_here` | Your Stripe Restricted API Key (`rk_test_...` / `rk_live_...`, recommended) or Secret Key (`sk_test_...` / `sk_live_...`). Server-only — do **not** prefix with `VITE_`. Add to local `.env` and Vercel project Environment Variables. |
| `STRIPE_WEBHOOK_SECRET` | `whsec_your_webhook_secret_here` | Your Stripe Webhook Signing Secret (`whsec_...`) from [Stripe Workbench Webhooks](https://dashboard.stripe.com/workbench/webhooks) (or `stripe listen --forward-to localhost:5173/api/webhook` locally). Server-only — do **not** prefix with `VITE_`. |

---

## Configured Parameters

These `fixed_by_ui` parameters from Checkout Studio are configured in [`api/create-checkout-session.js`](api/create-checkout-session.js):

**Files containing these parameters:**
- [`api/create-checkout-session.js`](api/create-checkout-session.js)

| Parameter | Value | Notes |
|-----------|-------|-------|
| `ui_mode` | `hosted_page` | Defaulted per Rule 10 (change to `hosted` if your REST API / SDK `< 21.0.0` requires it). |
| `billing_address_collection` | `auto` | Set on `sessionParams`. |
| `phone_number_collection[enabled]` | `true` | Sent as URL-encoded REST parameter. |
| `automatic_tax[enabled]` | `false` | Sent as URL-encoded REST parameter. |
| `allow_promotion_codes` | `false` | Sent as URL-encoded REST parameter. |
| `payment_method_collection` | `always` | Guarded to only be included when `mode === 'subscription'` (currently `mode` is `'payment'`, so omitted at runtime per Rule 8). |
| `submit_type` | `auto` | Set on `sessionParams`. |
| `saved_payment_method_options[payment_method_save]` | `enabled` | Sent as URL-encoded REST parameter (paired with `customer_creation: 'always'` in `payment` mode, as Stripe requires a customer when saving payment methods). |
| `integration_identifier` | `hosted_web_0001` | Set on `sessionParams`. |
| `origin_context` | `web` | Set on `sessionParams`. |

Preserved non-placeholder `sample_only` parameters in [`api/create-checkout-session.js`](api/create-checkout-session.js):
- `mode`: `'payment'` (one-time chauffeur journey payment)
- `success_url`: `` `${baseUrl}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}&ref=${refEncoded}#payment` ``
- `cancel_url`: `` `${baseUrl}/?stripe_status=cancelled&ref=${refEncoded}#payment` ``
- `line_items`: Dynamic GBP `price_data` (`unit_amount` in pence, vehicle name, route & pickup date/time description)

---

## Setup and Next Steps

### 1. Environment Variables
Add your Stripe Test Mode / Sandbox keys to `.env` (never commit `.env` to git):

```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=rk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

- **Local Vite Dev (`npm run dev`):** [`vite.config.js`](vite.config.js) loads `.env` via `loadEnv` and exposes `/api/stripe-config`, `/api/create-checkout-session`, `/api/verify-checkout-session`, and `/api/webhook`.
- **Vercel Production / Preview:** Set `VITE_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY` (prefer a Restricted API Key `rk_...` with Checkout Sessions read/write permissions), and `STRIPE_WEBHOOK_SECRET` as sensitive environment variables in Vercel Project Settings. [`vercel.json`](vercel.json) excludes `/api/*` from the SPA rewrite so serverless functions handle requests cleanly.

### 2. Project Structure
- [`api/create-checkout-session.js`](api/create-checkout-session.js) — Creates the Hosted Stripe Checkout Session (or falls back to `local_test_sandbox` while `STRIPE_SECRET_KEY` is unset).
- [`api/verify-checkout-session.js`](api/verify-checkout-session.js) — Verifies paid Checkout Sessions on return (`?stripe_status=success&session_id=...`).
- [`api/webhook.js`](api/webhook.js) — Verifies `Stripe-Signature` (HMAC-SHA256) and handles `checkout.session.completed`, `checkout.session.async_payment_succeeded` (gated on `payment_status !== 'unpaid'`), and `checkout.session.async_payment_failed` to update Supabase bookings/payments reliably even if customers close the browser before returning.
- [`api/stripe-config.js`](api/stripe-config.js) — Reports Stripe Test / Live / Simulator status to [`main.js`](main.js) and the Admin Portal.
- [`api/stripe-helpers.js`](api/stripe-helpers.js) — Shared Stripe REST helper (`https://api.stripe.com/v1/`), raw-body reader, and webhook signature verifier.
- [`main.js`](main.js) & [`index.html`](index.html) — Step 4 Payment UI, return handler (`handleStripeCheckoutReturn`), Supabase + Admin confirmation (`finalizeConfirmedBooking`), and local Test Simulator modal (`#modalStripeTestCheckout`).

### 3. Flow Overview
1. Customer clicks **Pay £XX.XX Securely with Stripe** on Step 4 (`#viewPayment`).
2. [`main.js`](main.js) saves the pending booking in `sessionStorage` and calls `POST /api/create-checkout-session`.
3. When `STRIPE_SECRET_KEY` is configured, the browser redirects to the Stripe-hosted `session.url`; when unconfigured locally, `#modalStripeTestCheckout` lets you test Card, Apple Pay, or Google Pay flows safely.
4. On completion, Stripe sends a signed webhook to `POST /api/webhook` (updating Supabase booking/payment records idempotently), and on redirect return (`?stripe_status=success&session_id=...`), [`main.js`](main.js) verifies the session with `GET /api/verify-checkout-session` and triggers `finalizeConfirmedBooking(...)`.

### 4. Testing Cards & Modes
When testing with `rk_test_...` / `sk_test_...` & `pk_test_...` keys in Test Mode / Sandbox, use [Stripe Test Cards](https://docs.stripe.com/testing):
- **Standard Visa Success:** `4242 4242 4242 4242` (any future `MM/YY`, any 3-digit CVC)
- **3D Secure Challenge:** `4000 0025 0000 3155`
- **Insufficient Funds Decline:** `4000 0000 0000 9995`

### 5. Next Steps Before Going Live
1. Paste real `pk_test_...`, `rk_test_...` (or `sk_test_...`), and `whsec_...` keys into `.env` and test a full end-to-end booking redirect on `http://localhost:5173`.
2. Register your production webhook endpoint (`https://<your-domain>/api/webhook`) in [Stripe Workbench Webhooks](https://dashboard.stripe.com/workbench/webhooks) subscribed to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`.
3. Note: Live Stripe Sandbox verification against `Jos Rural Car sandbox` (`acct_1URhW9HSZTJFsLIc`) confirmed that `ui_mode=hosted_page` is accepted directly by the Stripe API when paired with `customer_creation=always`.
4. Swap to `pk_live_...`, `rk_live_...` (or `sk_live_...`), and live `whsec_...` environment variables in Vercel when ready for live passenger payments.

### 6. Resources
- Stripe Support: https://support.stripe.com
- Stripe MCP & Docs: https://docs.stripe.com/mcp

