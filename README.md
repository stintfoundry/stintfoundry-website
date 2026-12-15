# Stint Foundry website

Storefront for Stint Foundry. Next.js 16 (App Router, Cache Components), next-intl for Spanish and English, Tailwind CSS v4, Overused Grotesk in one size, all uppercase, on a 12-column grid. Product data goes through a small commerce layer that uses a mock catalog today and the Shopify Storefront API later.

## Getting started

```bash
nvm use            # Node 22
npm install
cp .env.example .env.local
npm run dev         # http://localhost:3000 → redirects to /es
```

| Script                        | What it does                          |
| ----------------------------- | ------------------------------------- |
| `npm run dev`                 | Development server                    |
| `npm run build` / `npm start` | Production build and server           |
| `npm run lint`                | ESLint                                |
| `npm run typecheck`           | Generates route types and runs `tsc`  |
| `npm run format`              | Prettier (sorts Tailwind classes too) |

## Structure

```
messages/                  es.json, en.json (all UI copy)
public/placeholders/       placeholder product images
src/
  app/
    [locale]/              every page lives under the locale segment (root layout here)
    sitemap.ts, robots.ts
  components/              header, footer, product card, variant selector…
  i18n/
    routing.ts             locales + localized URLs (edit here to add a page)
    navigation.ts          locale-aware Link, redirect, usePathname…
    request.ts             loads messages for the current locale
  lib/
    commerce/              store-agnostic types + mock and Shopify providers
    seo.ts                 canonical/hreflang helpers, indexing switch
  proxy.ts                 locale detection and localized URL rewrites
```

## Routes

Spanish is the default locale. `/` redirects to the visitor's language.

| Page                 | Spanish                             | English                          | Status                  |
| -------------------- | ----------------------------------- | -------------------------------- | ----------------------- |
| Home                 | `/es`                               | `/en`                            | Placeholder content     |
| Shop                 | `/es/tienda`                        | `/en/shop`                       | Done (mock data)        |
| Product              | `/es/productos/[handle]`            | `/en/products/[handle]`          | Done, purchase disabled |
| About                | `/es/sobre-nosotros`                | `/en/about`                      | Stub                    |
| Contact              | `/es/contacto`                      | `/en/contact`                    | Stub                    |
| FAQ                  | `/es/preguntas-frecuentes`          | `/en/faq`                        | Stub                    |
| Size guide           | `/es/guia-de-tallas`                | `/en/size-guide`                 | Stub                    |
| Shipping             | `/es/envios`                        | `/en/shipping`                   | Stub                    |
| Legal notice         | `/es/legal/aviso-legal`             | `/en/legal/legal-notice`         | Stub                    |
| Privacy              | `/es/legal/privacidad`              | `/en/legal/privacy`              | Stub                    |
| Cookies              | `/es/legal/cookies`                 | `/en/legal/cookies`              | Stub                    |
| Terms of sale        | `/es/legal/condiciones-de-venta`    | `/en/legal/terms-of-sale`        | Stub                    |
| Returns and warranty | `/es/legal/devoluciones-y-garantia` | `/en/legal/returns-and-warranty` | Stub                    |

To add a page: create the folder under `src/app/[locale]`, add its localized URLs to `src/i18n/routing.ts`, and its copy to both message files.

## Products and Shopify

Pages only call `getProducts()` and `getProduct()` from `@/lib/commerce`, so the UI does not change when the data source does.

- **Now:** `COMMERCE_PROVIDER=mock` reads the catalog in `src/lib/commerce/providers/mock.ts`. Edit products, prices and options there.
- **Shopify:** set `COMMERCE_PROVIDER=shopify`, `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN`. Products come from the Storefront API, and "Checkout" in the side cart creates a Shopify cart and goes to its checkout (`src/lib/commerce/checkout.ts`).
- **Store setup, test purchase and moving to the live store:** see [docs/shopify.md](docs/shopify.md).
- **Ideas for future pieces** (not in the catalogue yet): [docs/product-concepts.md](docs/product-concepts.md).
- Product data is cached with the `products` tag. A Shopify product webhook calling `revalidateTag("products")` will refresh it.

## Search engines

`NEXT_PUBLIC_ALLOW_INDEXING` is `false` by default, which sends `noindex` and blocks crawlers in `robots.txt`. Set it to `true` only in production at launch, together with `NEXT_PUBLIC_SITE_URL`. Canonical URLs, hreflang alternates, the sitemap and Product JSON-LD are already in place.

## Launch stack

Services planned for launch, and why (prices as checked in December 2026):

| Need                                      | Service                                                                                                                                                                                                                                                                            | Cost                                                                                                                                            |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalogue, stock, orders, payments, taxes | Shopify Basic + the free Headless channel (Storefront API token). This site stays the storefront; only the payment page is Shopify's, branded with our logo, colours and font in its checkout settings.                                                                            | ~32 €/month (24 €/month paid yearly). Shopify Payments: 2.1 % + 0.30 € per EU card sale, 3.2 % + 0.30 € outside the EU; other gateways add 2 %. |
| Hosting this site                         | Vercel Pro (Hobby is non-commercial only).                                                                                                                                                                                                                                         | 20 $/month                                                                                                                                      |
| Domain and DNS                            | Cloudflare (already registered). `stintfoundry.com` points to Vercel; a subdomain such as `checkout.stintfoundry.com` points to Shopify so the payment page keeps our domain.                                                                                                      | Yearly renewal                                                                                                                                  |
| `hello@stintfoundry.com`                  | Cloudflare Email Routing: forwards to an existing inbox, free. Use Google Workspace or Zoho only if a real mailbox is needed.                                                                                                                                                      | Free                                                                                                                                            |
| Notify list and launch emails             | Brevo free plan (300 emails/day, up to 100,000 contacts). Set `BREVO_API_KEY` and `BREVO_LIST_ID` (see `.env.example`) and name it in `src/lib/legal.ts`.                                                                                                                          | Free                                                                                                                                            |
| Analytics                                 | Vercel Web Analytics (cookieless visit counts, no consent). PostHog EU for paths, funnels and session recordings, only after cookie consent: `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `src/lib/analytics.ts`; checkout steps via the Shopify pixel in `docs/shopify-posthog-pixel.js`. | Free (PostHog: 1M events and 5,000 recordings a month)                                                                                          |

## Before launch

- [x] Typeface (Overused Grotesk, 10.12.2026; IBM Plex Mono before), wordmark, colors and grid
- [ ] Product photos for Dark Star and Burnt Destiny (gray placeholders for now)
- [x] Default Open Graph image (`public/og.png`, logo and claim; per-page Open Graph via `pageOpenGraph` in `src/lib/seo.ts`)
- [ ] Favicon with the new logo mark
- [x] Redesign the notify-list welcome email (`emails/welcome.{en,es}.html`, from the Figma frames, 15.12.2026)
- [ ] Re-paste the welcome emails in Brevo (Code your own) after deploying `public/email/`, fill in the owner data in their footer, and make sure the logo doesn't show as an attachment (Brevo's "embed images" option off).
- [x] Claim ("Leave it on.") and mission in `messages/*.json`, emails and [docs/brand.md](docs/brand.md)
- [ ] Final copy for the remaining pages (FAQ, size guide, shipping, contact) following docs/brand.md
- [ ] Legal pages written (required before the first sale, pre-orders included); have them reviewed by a lawyer or gestoría
- [x] Cookie consent banner before adding any analytics or ad pixels (analytics category on, for PostHog)
- [ ] Shopify: add the PostHog custom pixel (`docs/shopify-posthog-pixel.js`) once the store is connected
- [x] Connect the side cart to a Shopify cart and its checkout (`src/components/cart/`)
- [ ] Replace the placeholder contact email in `src/lib/store-config.ts`
- [ ] Fill in the owner data in `src/lib/legal.ts` and have the legal texts reviewed
- [ ] Write the terms of sale and the returns policy (`/legal/terms`, `/legal/returns`)
- [ ] Set `BREVO_API_KEY` / `BREVO_LIST_ID` and link `/notify` from the site
- [ ] Category pages (the home tiles link to the shop for now)
- [ ] Live Shopify store set up following [docs/shopify.md](docs/shopify.md) (the dev store can't go live)
- [ ] Hosting (Vercel recommended for Next.js) and the stintfoundry.com domain
- [ ] SEO review, to get the most out of it before opening:
  - Titles, descriptions and Open Graph images per page and locale; Product JSON-LD with price, availability and SKU.
  - Sitemap, robots, canonical and hreflang with the final domain (`NEXT_PUBLIC_SITE_URL=https://www.stintfoundry.com`), and `NEXT_PUBLIC_ALLOW_INDEXING=true` only when the site opens.
  - Core Web Vitals (Lighthouse / PageSpeed): home photo weight, fonts, layout shift.
  - Alt texts, heading order, internal links; Google Search Console and Bing Webmaster set up with the sitemap.
- [x] Cleanup (09.12.2026): Pilat Wide and IBM Plex Mono Medium fonts, hero videos, noise texture, editorial and home photos, the commented-out home photo and its CSS, unused brand marks, the `freeShipping` message key and the project `.zip`.
- [ ] Remove the placeholder catalogue images (`public/images/products/`, the test hoodie) once real photos are in Shopify.
- [ ] Shipping setup before the first sale:
  - Choose the carrier (Correos, an agency or a shipping aggregator) and add its rates to the Shopify shipping zones (`docs/shopify.md`).
  - Labels: at first, print on A4 (adhesive label sheets, or paper and clear tape), or use the carrier's QR drop-off with no label if it offers one.
  - Thermal label printer (no ink, 100 × 150 mm rolls, the standard size most carriers generate; entry models such as Zebra, Munbyn or Rollo, about 100–200 €) once there are more than 5–10 orders a week. Check it works with the chosen carrier's label format before buying.
- [ ] Lighthouse 100 in Performance, Accessibility, Best Practices and SEO on the home, shop, product and legal pages, mobile and desktop (or as close as the stack allows; note what can't reach 100 and why). Measure on production (`www.stintfoundry.com`), not locally.
- [ ] Security review (first pass done 06.12.2026):
  - [x] No secrets in the repo or its git history (checked `.env*`, Brevo, Shopify and preview tokens); `.env*` and `*.zip` are gitignored. Only `NEXT_PUBLIC_*` values reach the browser.
  - [x] `npm audit`: 0 vulnerabilities.
  - [x] Security headers in `next.config.ts`: CSP (production only), HSTS, `X-Frame-Options: DENY`, COOP, nosniff, referrer and permissions policies.
  - [x] Notify form: honeypot, rate limit (5 per IP every 10 minutes, in memory), server-side validation of every field; the stored consent text comes from our own copy, not from the browser.
  - [x] Checkout action: validates cart lines and cart IDs before calling Shopify; errors never reach visitors.
  - [ ] 2FA on GitHub, Vercel, Cloudflare, Shopify and Brevo.
  - [ ] Vercel env vars set for Production only where needed; least-privilege keys (Brevo: Contacts only; Shopify: public Storefront token only). Rotate any key that was ever pasted somewhere public.
  - [x] Notify form bot check: Cloudflare Turnstile (`src/lib/turnstile.ts`); set `TURNSTILE_SECRET` in Vercel (site key built in).
  - [ ] If junk signups still show up: move the rate limit to a shared store (e.g. Upstash Redis) or turn on Brevo's double opt-in.
  - [ ] Waitlist mode: `PREVIEW_TOKEN` long and random, changed if it leaks.
