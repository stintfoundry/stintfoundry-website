<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions

- Every page lives under `src/app/[locale]`. Register new routes and their localized URLs in `src/i18n/routing.ts`.
- Import `Link`, `redirect`, `usePathname` and `useRouter` from `@/i18n/navigation`, never from `next/link` or `next/navigation`.
- All UI copy goes in `messages/es.json` and `messages/en.json` (same keys in both).
- Product data only through `@/lib/commerce` (`getProducts`, `getProduct`). Never call a provider directly from a page.
- Typography: Overused Grotesk (`src/app/fonts.ts`, Regular 400 and Medium 500, OFL). Body text is one size, 12px (`text-base` in `globals.css`), tracked +1 % (`--tracking-base`, on `body`). Only a few things are set large, in Medium at -5 % (`tracking-display`): the home headline and shop block, the product title, the notify title, and the solid ink blocks (add to cart, notify me, checkout). Otherwise hierarchy comes from placement on the grid, not from size, weight or gray. All text is uppercase (set on `body`; typed input values keep their case).
- Copy: follow `docs/brand.md` (claim "Leave it on.", mission, voice, CAST_/HEAT_ naming). Claims stay in English in both locales. Product sheets live in `docs/cast-*.md`.
- Colors: `ink` (#322A29) on `canvas` (#FCFBFB). `line` only for the frame hairlines and dividers, `placeholder` for missing photos. Brand marks live in `src/components/brand.tsx` and use currentColor.
- Grid: 12 columns (4 on phones) between the outer margins; vertically one screen is the menu bar, ten rows and the footer bar (`--m`, `--g`, `--bar`, `--row` in `globals.css`, in cqw of `<body>`). Use `Grid` / `PageIntro` (`src/components/grid.tsx`) and place things with col-start/col-span; content sits in columns 2 to 11 (column 1 and 12 stay empty as breathing room), with the grid almost two gaps in from the hairlines (`--inset`). The menu bar sits at the top, above the top crosshairs (centred in columns 5 to 8), the footer bar at the very bottom, below the bottom ones; the home is one screen split by hairlines: the mark, a band with the headline (the one large type, Medium, `tracking-display`) and the shop button (the notify page in waitlist mode), and the name, claim and year near the bottom. No scroll. Main actions are solid ink buttons with square corners (`h-6 bg-ink px-2 text-canvas`).
- Links: in the page body use `body-link` (underlined, the underline lifts on hover); in the menu and footer use `nav-link` (underline only on hover).
- Frame: the side hairlines, the full-width lines under the menu bar and above the footer bar, and the four crosshairs are fixed site-wide in `site-frame.tsx`; don't add them to pages. The menu bar and the footer bar are both sticky: content scrolls under them, never past them. No "·" separators or arrow characters.
- Hairlines always run edge to edge: across the whole screen on pages, across the whole panel in the cart drawer or any other panel. Never stop a divider at the content padding (pad the content inside instead). Photos and other content always stay inside the grid, never past the side hairlines.
- Page transition ("window"): every navigation opens the new page on the footer hairline and grows it up to the menu hairline (never over the bars), its top edge a full-width hairline; going back plays it in reverse. A page load straight onto the home first shows the mark alone, then builds the frame (crosshairs fly in from the corners, lines, then the header and footer text), then reveals the home the same way (home intro, `app/[locale]/page.tsx`); navigations inside the site skip it. CSS in `globals.css` ("Page transition"), forward through React `ViewTransition` in `app/[locale]/template.tsx`, back through `components/back-transition.tsx` (React skips view transitions on popstate). Every page must keep its `.page-shell` wrapper from the template.
- Naming: industrial and a little unfinished. Pieces are `CAST_001`… (`Product.code`), production is marked by a steel heat (`CURRENT_HEAT`, `HEAT_01`), shown as data, never as a drop or a limited run (see `docs/brand.md`), the footer carries `SITE_REVISION`, documents are `PROCESS_` / `SPEC_` / `LOG_`. States read like production ("In production"), unknown specs read `TBD`, missing photos `IMAGE_PENDING`. Copy is short and factual: data over adjectives.
- Cart: client-side (`src/components/cart/`), kept in localStorage, opened as a side drawer from the menu. Add to cart only works for sellable variants (all mock variants are "Coming soon").
- Legal: texts in `src/content/legal.ts` (Spanish is binding, English mirrors it), owner data in `src/lib/legal.ts`, rendered by `legal-page.tsx`. Anything that sets non-technical cookies or storage must wait for consent: `hasConsent()` / `CONSENT_EVENT` in `src/lib/consent.ts`, and be listed in the cookie policy.
- Analytics: Vercel Web Analytics (cookieless, always on) and PostHog EU (`src/lib/analytics.ts`), loaded only after the visitor accepts the "analytics" cookie category (`src/lib/consent.ts`); requests go through `/ingest` (rewrites in `next.config.ts`, excluded from `src/proxy.ts`). Funnel events: `product_viewed`, `add_to_cart`, `cart_opened`, `cart_item_removed`, `checkout_clicked`, `checkout_failed`, `notify_signup` via `track()` (never `posthog` directly: it must stay behind consent); on Shopify's checkout, `checkout_started` … `order_completed` come from the custom pixel in `docs/shopify-posthog-pixel.js`, tied to the visitor by the `_ph_distinct_id` / `_ph_session_id` cart attributes. Never send names, emails or addresses to analytics. Server-side, `src/lib/posthog-logs.ts` sends a few log lines (notify signups, checkout carts; no personal data) to PostHog Logs. A new tracker needs a consent category and a line in the cookie policy (`src/content/legal.ts`).
- Notify list: `NotifyForm` (`src/components/notify-form.tsx`) on `/notify` (noindex, out of the sitemap until launch) and on product pages while nothing is sellable (with piece and length). It asks for the country, limited to where we ship (`src/lib/shipping.ts`, EU for now). `src/lib/notify-action.ts` saves to Brevo (`BREVO_API_KEY`, `BREVO_LIST_ID`) or `WAITLIST_WEBHOOK_URL`. Wording is "let me know", never buying.
- Run `npm run lint`, `npm run typecheck` and `npm run build` before committing.
