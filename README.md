# Bechedaw client

Latest verification (22 December 2026): hosted Stripe Checkout was completed in Chrome using the test card, returned to the success page and fulfilled the order through a Stripe-originated webhook. PDF receipt, shipping, delivery, review and a real Stripe test refund passed. This completes the hosted-payment check described as pending in the earlier deployment notes below.

Buyer and seller inboxes refresh active conversations every three seconds and thread lists every four seconds while visible. Hidden tabs pause refreshes. Testimonials are loaded from stored buyer reviews.

Google login is configured in production. `GOOGLE_CLIENT_ID` and the sensitive `GOOGLE_CLIENT_SECRET` are set only on the client deployment's server environment. The registered redirect URI is `https://bechedaw-client-eight.vercel.app/api/auth/callback/google`. Live Google account sign-in, buyer role, protected profile and session restoration after reload passed. The dedicated Google Cloud project is `bechedaw-marketplace-518911` and the OAuth audience is In production. Credentials are excluded from Git.

Authentication explicitly reconnects the shared MongoDB client before handling auth requests and protected server renders. An isolated test created a real Better Auth session, closed the MongoDB client, then verified concurrent reconnection and session recovery through the auth hook.

Bechedaw is a responsive community marketplace for pre-loved goods. The client uses Next.js App Router, TypeScript, Tailwind CSS 4, and Better Auth.

| Project           | Link                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------- |
| Client repository | [github.com/shadianoormou/bechedaw-client](https://github.com/shadianoormou/bechedaw-client) |
| API repository    | [github.com/shadianoormou/bechedaw-server](https://github.com/shadianoormou/bechedaw-server) |
| Live site         | [bechedaw-client-eight.vercel.app](https://bechedaw-client-eight.vercel.app)                 |
| Live API          | [bechedaw-server-two.vercel.app](https://bechedaw-server-two.vercel.app/health)              |

## Features

- Responsive storefront, category discovery, listing search, filters, sorting, and server pagination
- Listing detail pages, buyer checkout handoff, and payment status pages
- Buyer, approved seller, and admin dashboards with role-aware navigation
- Email and password sign-in backed by Better Auth and MongoDB
- Model-backed shopping assistant (Grok/xAI in production, with Gemini support) that displays only approved live listings
- Seller application and listing moderation workflows
- Contact, about, terms, unauthorized, and not-found pages

## Local setup

Requirements: Node.js 20 or newer, pnpm 11, MongoDB, and the API service in `../server`.

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

The web app runs at `http://localhost:3000`. Start the API on port 4000 and configure the same MongoDB database and Better Auth settings on both services. See [the API setup](../server/README.md).

## Environment

| Variable               | Purpose                                                |
| ---------------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | Public URL for the Next.js app and Better Auth         |
| `NEXT_PUBLIC_API_URL`  | Express API base URL                                   |
| `MONGODB_URI`          | MongoDB connection string used by Better Auth          |
| `MONGODB_DB`           | Shared database name                                   |
| `BETTER_AUTH_SECRET`   | Long random secret used to sign auth sessions and JWTs |

Copy `.env.example` and replace all values for deployment. Never commit `.env.local` or production secrets.

## Checks

```bash
pnpm exec tsc --noEmit
pnpm build
```

The build script uses Next.js Webpack to support environments where the native SWC binary cannot load.

## Deployment and demo accounts

The site is deployed to Vercel, backed by the separate Express deployment and a shared free MongoDB Atlas database. Browse 24 clearly labeled sample listings across six categories. Email/password login supports buyer, approved seller, and administrator accounts.

Checkout uses a Stripe sandbox provisioned through the Vercel Marketplace. No real money is charged. The server verifies the gateway response, amount, currency, order reference, and reservation before confirming a purchase. Stripe is also supported when separately configured. Deployed Checkout session creation works. The order lifecycle was exercised with a real Stripe test PaymentIntent and a signed QA Checkout webhook. Completing the hosted Checkout page remains a separate browser check.

Demo emails: `user@bechedaw.demo`, `seller@bechedaw.demo`, and `admin@bechedaw.demo`. Their generated password is delivered privately with the project handoff; it is not a production secret and is not published in this repository. Create your own buyer account through `/register` if you do not have the reviewer credentials.

The deployed assistant uses a free Grok/xAI Vercel Marketplace integration for model-backed intent extraction. Gemini direct and Vercel AI Gateway remain supported alternatives. An unavailable provider falls back to deterministic database search, and the API reports the actual engine and provider status. Regardless of provider, recommendation cards are loaded only from approved MongoDB listings.

## Packages used

Next.js, React, TypeScript, Tailwind CSS, Better Auth, MongoDB driver, Lucide icons, Sonner, Motion, Zod, React Hook Form, and its resolvers.

## Verification

The client passes TypeScript, ESLint, and a Webpack production build. Real Better Auth signup/login, role verification, JWT requests to Express, and private page refreshes are covered by the API repository’s `tests/auth-smoke.mjs`. Browser checks cover catalog pagination, a 390px phone layout, buyer login, and session restoration after reload.

## Demonstration accounts

The seed process creates `admin@bechedaw.demo`, `user@bechedaw.demo`, and `seller@bechedaw.demo`. Their password is set privately through `DEMO_ACCOUNT_PASSWORD`; it is never committed. Demo inventory is explicitly described as sample items for sandbox payments.
