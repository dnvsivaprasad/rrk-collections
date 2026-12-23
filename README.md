# RRK Collections

Saree boutique storefront + admin portal. Next.js (App Router) + TypeScript + Tailwind + Supabase. Enquiries go through WhatsApp (no cart, no payments in v1).

> **Status: source code complete for all five phases, but NOT yet installed, type-checked, linted or tested.**
> Read `STATUS.md` before relying on anything.

## 1. Prerequisites
- Node.js 20+ and Git
- A Supabase project
- A Google Cloud OAuth client (Web application)

## 2. Install
```bash
npm install          # creates package-lock.json (commit it)
cp .env.example .env.local   # then fill in the values
```

## 3. Database
Run the SQL in `supabase/migrations/` in filename order (Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`), then run `supabase/seed.sql` in the SQL editor.

## 4. Google sign-in
1. Google Cloud Console: create OAuth client (Web). Authorised redirect URI = the callback URL shown in Supabase → Authentication → Providers → Google.
2. Supabase → Authentication → Providers → Google: paste client ID and secret.
3. Supabase → Authentication → URL Configuration: Site URL = your site URL; add Redirect URLs `http://localhost:3000/auth/callback` and `https://rrkcollections.com/auth/callback` (and your Vercel preview domain if used).

## 5. Make yourself admin
Sign in once on `/auth/login`, then in the Supabase SQL editor:
```sql
insert into public.admin_users (user_id) select id from auth.users where email = 'YOUR_EMAIL@example.com';
```
Then open `/admin`. Non-admins get a 404 there.

## 6. Run
```bash
npm run dev          # http://localhost:3000
npm run typecheck && npm run lint && npm test
npm run build
```

## 7. Deploy (Vercel)
Import the Git repo, set the four environment variables from `.env.example` (service-role key as a server-only variable), add the domain `rrkcollections.com`, then set `NEXT_PUBLIC_SITE_URL=https://rrkcollections.com`.

## Structure
- `app/(store)` public site · `app/admin` admin portal (server-side `requireAdmin()` on every page and action) · `app/auth` Google OAuth · `app/api/enquiry` rate-limited click logging
- `lib/config.ts` central business configuration · `lib/whatsapp` click-to-chat builders · `lib/supabase` clients (browser / server / public / service-role)
- `services/` data access · `schemas/` Zod validation · `components/` UI · `supabase/` migrations + seed
