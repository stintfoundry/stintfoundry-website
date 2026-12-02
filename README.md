# Stint Foundry website

Storefront for Stint Foundry. Next.js 16 (App Router, Cache Components), next-intl for Spanish and English, Tailwind CSS v4, Radio Canada Big as the only typeface (bold uppercase titles, -2% tracking). Product data goes through a small commerce layer that uses a mock catalog today and the Shopify Storefront API later.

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
- **Later:** create a Shopify store, install the Headless (or Storefront API) app, then set `COMMERCE_PROVIDER=shopify`, `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN`. The Shopify provider is written but has not been run against a real store yet.
- Product data is cached with the `products` tag. A Shopify product webhook calling `revalidateTag("products")` will refresh it.
- Still to build with Shopify: cart, checkout redirect and pre-order handling.

## Search engines

`NEXT_PUBLIC_ALLOW_INDEXING` is `false` by default, which sends `noindex` and blocks crawlers in `robots.txt`. Set it to `true` only in production at launch, together with `NEXT_PUBLIC_SITE_URL`. Canonical URLs, hreflang alternates, the sitemap and Product JSON-LD are already in place.

## Before launch

- [x] Typeface (Radio Canada Big), wordmark, colors and hero
- [ ] Product photos for Dark Star and Burnt Destiny (gray placeholders for now)
- [ ] Favicon and default Open Graph image
- [ ] Final claim and copy in `messages/*.json`
- [ ] Legal pages written (required before the first sale, pre-orders included); have them reviewed by a lawyer or gestoría
- [ ] Cookie consent banner before adding any analytics or ad pixels
- [ ] Connect the newsletter form in the footer (`src/components/newsletter-form.tsx`) to Klaviyo or Shopify Email
- [ ] Category pages (the home tiles link to the shop for now)
- [ ] Shopify connected, cart and checkout
- [ ] Hosting (Vercel recommended for Next.js) and the stintfoundry.com domain
