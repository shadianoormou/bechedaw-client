# Bechedaw client

Bechedaw is a responsive community marketplace for pre-loved goods. The client uses Next.js App Router, TypeScript, Tailwind CSS 4, and Better Auth.

| Project | Link |
| --- | --- |
| Client repository | [github.com/shadianoormou/bechedaw-client](https://github.com/shadianoormou/bechedaw-client) |
| API repository | [github.com/shadianoormou/bechedaw-server](https://github.com/shadianoormou/bechedaw-server) |
| Live site | Not deployed yet |

## Features

- Responsive storefront, category discovery, listing search, filters, sorting, and server pagination
- Listing detail pages, buyer checkout handoff, and payment status pages
- Buyer, approved seller, and admin dashboards with role-aware navigation
- Email and password sign-in backed by Better Auth and MongoDB
- Gemini grounded shopping assistant that displays only approved live listings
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

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL for the Next.js app and Better Auth |
| `NEXT_PUBLIC_API_URL` | Express API base URL |
| `MONGODB_URI` | MongoDB connection string used by Better Auth |
| `MONGODB_DB` | Shared database name |
| `BETTER_AUTH_SECRET` | Long random secret used to sign auth sessions and JWTs |

Copy `.env.example` and replace all values for deployment. Never commit `.env.local` or production secrets.

## Checks

```bash
pnpm exec tsc --noEmit
pnpm build
```

The build script uses Next.js Webpack to support environments where the native SWC binary cannot load.

## Deployment and demo accounts

Live URL: not deployed yet. Configure MongoDB, deploy this client and the API, then set the URLs and secrets listed above. Payment checkout also requires Stripe credentials in the API. Gemini is optional for deterministic search fallback, but must be configured to enable Gemini intent parsing.

No public demo credentials are seeded. Create accounts through `/register`. To create an administrator, first create a normal account and then follow the protected database role promotion instructions in the API README. Do not put a real password in project documentation.
