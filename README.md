# Cadence — Full-Stack Subscription & Recurring Expense Tracker

Cadence helps individuals and teams see recurring costs clearly. Track subscription details, plan for renewals, and understand spending by category in a clean, responsive workspace.

**Live demo:** [Cadence on Vercel](https://cadence-app-orpin.vercel.app/)

**Privacy policy:** [Cadence Privacy Policy](https://cadence-app-orpin.vercel.app/privacy)

## Features

- At-a-glance dashboard with monthly spend, upcoming renewals, and active subscription KPIs.
- Category spending donut chart with an interactive subscription table.
- Slide-over details for billing history, reminders, edits, pause/resume, and deletion.
- Analytics view with annualized commitments, category breakdowns, and a six-month spend projection.
- Interactive monthly renewal calendar with recurring monthly charges and direct access to subscription details.
- Supabase email/password authentication and user-scoped subscription CRUD.
- Google OAuth sign-in through Supabase Auth.
- Public product landing page and privacy policy.
- PostgreSQL Row-Level Security (RLS) policies to protect each user's subscription data.
- Installable Progressive Web App with browser install prompts and iOS Home Screen instructions.
- Responsive layout for desktop, tablet, and mobile.

## Tech stack

- React
- Vite
- Tailwind CSS
- Supabase (PostgreSQL and Auth)
- Figma (product design)
- Vercel (deployment)

## Local setup

### Prerequisites

- Node.js 18 or newer
- A Supabase project

### Install

```bash
git clone https://github.com/arpan260/cadence-app.git
cd cadence-app
npm install
```

### Configure Supabase

Copy `.env.example` to `.env`, then set the values from your Supabase project's API settings:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-key>
```

In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql) to create the subscriptions table and enable its user-scoped RLS policies. Keep `.env` local; it is ignored by Git.

To enable Google sign-in:

1. Create a Google OAuth client and add `https://<project-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI in Google Cloud.
2. Enable Google under Supabase Authentication → Providers and enter that OAuth client's ID and secret.
3. Keep the site URL at `https://cadence-app-orpin.vercel.app/` and add `https://cadence-app-orpin.vercel.app/**` and `http://127.0.0.1:5173/**` to Supabase's allowed redirect URLs.

Keep the Google client secret in Supabase; it does not belong in the frontend `.env`.

## Currency preferences

Each subscription and monthly budget retains its billing currency; the global selector converts all app views into the chosen display currency using daily rates from `open.er-api.com`. The latest rates are cached in browser storage, with a clearly labeled built-in fallback when the API is unavailable. No account or subscription data is sent to the rate service.

Before deploying this feature to an existing Supabase project, run [`supabase/billing-currency.sql`](supabase/billing-currency.sql) in the SQL Editor. Existing subscription amounts are assigned GBP by this migration. New and edited subscriptions let users select their original billing currency.

For signup anti-abuse enforcement, run [`supabase/signup-validation.sql`](supabase/signup-validation.sql), then select `public.block_disallowed_signup_emails` under Supabase Authentication → Hooks → Before User Created. The client-side check improves signup feedback; the Auth Hook is required to enforce the policy against direct API requests.

### Run the app

```bash
npm run dev
```

Create a production build with:

```bash
npm run build
```
