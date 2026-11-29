# @ecomerece/web

Next.js 16 App Router storefront and staff dashboard. All data access goes
through the headless SDK in `packages/frontend` (`@ecomerece/frontend`); the web
app never calls `fetch('/api/...')` directly.

## Run

```bash
bun install
bun run dev            # API on :8000, web on :3000
```

`/api/:path*` is rewritten to `API_ORIGIN` (default `http://localhost:8000`) in
`next.config.ts`, so the browser stays same-origin.

### Environment

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin used by metadata, sitemap and robots. Required for a production build. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase project URL (Google sign-in). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase anon key. |
| `API_ORIGIN` | Server-side proxy target for `/api/*` (default `http://localhost:8000`). |
| `ALLOWED_DEV_ORIGINS` | Comma-separated extra LAN origins for phone testing. |

Without the Supabase variables the app still renders: sign-in is unavailable and
every protected route shows its sign-in gate instead of failing.

## Structure

```
app/
  layout.tsx           root metadata, theme bootstrap, header/footer
  page.tsx             home + WebSite JSON-LD
  products/            listing, detail, variants, reviews
  categories/          listing and category detail
  vendors/             directory and vendor storefront
  reviews/             public review feed
  auth/                Google sign-in + OAuth callback
  cart/                cart and address-based checkout
  account/             profile, orders, addresses, seller store
  dashboard/           role-aware staff/seller area
components/
  ui/                  Button, Card, Badge, Input, Select, Skeleton, Progress
  access-gate.tsx      explicit sign-in / role gates
  protected-page.tsx   guest, role and profile-error states
  providers.tsx        QueryClient, theme, toasts, auth, OAuth callback
lib/
  session.ts           hydration-safe session snapshot (server: signed out)
  seo.ts               canonical/OG helpers
  utils.ts             class composition and formatting
```

## Design system

Tailwind CSS v4 CSS-first tokens in `app/globals.css` (OKLCH, `.dark`
overrides, `container-page`, mobile 16px form controls). UI primitives are local
and dependency-free; `cn()` in `lib/utils.ts` joins classes. There is no
`tailwind.config.js`.

## Known API mismatches (not fixed here)

These are API-side contracts; the UI adapts or omits the affordance rather than
changing server code.

1. **Order list items have no `status`/`orderType`.** `OrderListItem` (admin and
   buyer lists) only carries `deleted`, so list views cannot show a status badge
   or gate confirm/complete actions. The vendor list does include `status`.
   A detail read model is required to restore status-aware list actions.
2. **No buyer-facing cart-line removal.** `DELETE /cart/admin/:id` is admin-only;
   the cart page therefore has no remove control.
3. **Reviews require an `orderId`.** There is no UI to write a review until an
   order-owned review flow exists; the product page is read-only.
4. **Public vendor list omits logos.** Only the admin list includes `images`, so
   the directory falls back to initials.
5. **Detail-page metadata is generic.** Product/category/vendor pages are
   client-rendered, so their titles/canonicals are route-based rather than
   data-derived; an SSR catalogue endpoint would let `generateMetadata` use real
   titles. The sitemap lists public static routes only for the same reason.
