# Build status (honest report)

Written in a sandbox with no network: **no `npm install`, no type check, no lint, no tests, no Supabase, no browser were run.** Expect a first round of compile/lint fixes. Fix those before trusting any item below.

## Written (untested)
**Phase 1 Foundation:** project config, strict TS, Tailwind palette + fonts, 3 SQL migrations (schema, RLS, storage) + seed, Supabase clients, middleware, Google OAuth login + callback, store and admin shells.
**Phase 2 Admin:** dashboard (analytics clearly labelled as not sales), product list/create/edit/publish/archive/delete, SKU auto-generation (DB sequence), image upload/reorder/main/delete, categories, collections, banners, store settings (incl. policy text).
**Phase 3 Storefront:** homepage sections, product listing with search/filters/sort/pagination, product page with gallery + zoom, guest wishlist (localStorage), account wishlist (Postgres) with merge on sign-in, static/policy pages.
**Phase 4 WhatsApp:** single-product and multi-product wishlist enquiry, URL-encoded wa.me links, click tracking via `/api/enquiry`.
**Phase 5 Production:** metadata, canonical URLs, sitemap, robots, Product + Breadcrumb JSON-LD, security headers, ISR caching for public pages.
**Tests written (never run):** `tests/*.test.ts` for WhatsApp links, price helpers, Zod schemas.

## Known gaps / deviations
- **React Hook Form** is installed but forms use server actions + Zod (works without JS state). Migrate if you want RHF.
- **Sharp** is installed but unused: images are uploaded as-is (max 5 MB) and Next.js image optimisation serves WebP/AVIF. Add resizing on upload if you need it.
- **shadcn/ui** CLI could not run; a small hand-written `components/ui/button.tsx` follows its conventions. Run `npx shadcn@latest init` if you want the full set.
- **Rate limiting** is in-memory (per serverless instance). Use Upstash/Vercel KV for real protection.
- **Instagram gallery** shows a link only (no image feed). **Homepage section ordering** is fixed in code; banners, collections, flags and categories are admin-managed.
- Many-to-many link updates on product save are delete + insert (not transactional).
- Category/collection/banner ordering is by a numeric "display order" field (no drag and drop).
- Product image reorder uses up/down buttons.
- No generated Supabase types (`supabase gen types`); queries are loosely typed and cast.
- Not done at all: real saree photos/content, Vercel + domain setup, Lighthouse/Core Web Vitals work, security review, responsive testing on devices, end-to-end tests.

## Verify first
1. `npm install`, `npm run typecheck`, `npm run lint`, `npm test`: fix errors.
2. Apply migrations to a fresh Supabase project; confirm RLS: anon cannot read drafts, cannot write anything; a non-admin signed-in user cannot write products; wishlists are owner-only.
3. Sign in, become admin, create a product with images, publish, view on the storefront, test WhatsApp links on a phone.
