# Shopify setup

The site is the storefront. Shopify holds the catalogue, stock, orders and payments, and only its checkout page is shown to buyers. The code side is done: `src/lib/commerce/providers/shopify.ts` reads products and `src/lib/commerce/checkout.ts` turns the browser cart into a Shopify cart and sends the buyer to its `checkoutUrl`.

There are two stores:

- **Dev store** (`stintfoundry-dev.myshopify.com`): free, for testing. It always has a storefront password and can only take test payments. It **cannot** become the live store.
- **Live store**: a new store on the Basic plan, created when we are ready to sell. Everything below has to be done again there.

## Store checklist

Do this in the Shopify admin of each store.

1. **Taxes.** Settings → Taxes and duties → European Union: "Collect VAT" in Spain. Leave cross-border (OSS) and IOSS off while EU sales outside Spain stay under 10,000 €/year. Markets → Spain → Taxes: "Prices include sales tax".
2. **Currency and address.** Settings → General: EUR, store address in Spain.
3. **Shipping (EU only for now).** Same countries as `src/lib/shipping.ts`.
   - Markets: keep Spain and add a "European Union" market with the other 26 member states (EUR, prices include tax). Leave out the Canary Islands, Ceuta and Melilla: outside the EU VAT area, with customs and IGIC.
   - Settings → Shipping and delivery: one zone for Spain (peninsula and Balearics) and one for the rest of the EU, each with at least one rate. Without a rate for the buyer's address, checkout won't let them pay.
   - VAT: while sales to the rest of the EU stay under 10,000 €/year, Spanish VAT applies to all of them. Check a test order to another EU country shows 21 %. Above the threshold, turn on cross-border collection (OSS) and register for OSS with the tax office.
   - Shipping anywhere else (UK, US, Switzerland…) means customs and, for the UK, registering for UK VAT from the first sale. Update `src/lib/shipping.ts` and this list together.
4. **Languages.** Settings → Languages: add Spanish and publish it. Markets → Spain → Domain / language: add Spanish. The site passes the page language to checkout.
5. **Payments.**
   - Dev store: Settings → Payments → "See all other providers" → "(for testing) Bogus Gateway". Card number `1` = approved, `2` = declined; any name, future date and CVV.
   - Live store: Shopify Payments (Complete setup with real tax and bank details). Do not activate Bogus Gateway.
6. **Headless channel.** Install the Headless app (by Shopify), "Create storefront", copy the **Public access token** from Storefront API.
7. **Products.** Status Active, stock set (or "Track quantity" off), and published to the **Headless** sales channel. A product that misses any of these is not for sale and the site shows the notify form instead of "Add to cart".
   - Optional metafields (Settings → Custom data → Products, with Storefront access): `custom.code` (single line text, e.g. `CAST_001`) and `custom.weight_grams` (integer). Without them the code is hidden and the weight shows as TBD.
   - To move products between stores: Products → Export (CSV) → Import in the other store. Images, metafields and channel publishing need checking after import.
8. **Send theme pages to the site.** Online Store → Themes → ⋯ → Edit code → `layout/theme.liquid`, right after the opening `<head>`:

   ```liquid
   {% unless request.design_mode %}
     <script>window.location.replace("https://stintfoundry.com/");</script>
   {% endunless %}
   ```

   Shopify links back to its own storefront from checkout ("Continue shopping", the logo) and from emails; this sends those visits to our site. Use `http://localhost:3000/` on the dev store while testing locally. Use the same host as `NEXT_PUBLIC_SITE_URL` (with or without `www`).

9. **Checkout branding.** Settings → Checkout → Customize: logo, colours and font.
10. **Live store only:**
    - Remove the storefront password (Online Store → Preferences).
    - Optional: a checkout subdomain such as `checkout.stintfoundry.com` (Settings → Domains, CNAME in Cloudflare with the proxy off) so the payment page keeps our domain.
    - Returns: 14 days (EU withdrawal period).
    - Invoices: issued through TicketBAI (gestoría or an app), not Shopify's VAT invoices.

## Site configuration

In `.env.local` (local) or Vercel → Environment Variables (production):

```
COMMERCE_PROVIDER=shopify
SHOPIFY_STORE_DOMAIN=<store>.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=<public access token>
```

Restart `npm run dev` after changing it. With `COMMERCE_PROVIDER=shopify` the shop only lists products published to Headless; `mock` brings back the placeholder catalogue and disables checkout.

## Test purchase

1. Open a product, "Add to cart", then "Checkout" in the side cart.
2. Dev store only: the first time, Shopify asks for the storefront password (Online Store → Preferences). Enter it, go back to the site (the cart is still there) and press "Checkout" again. From then on it goes straight to checkout in that browser.
3. Pay with the Bogus Gateway card `1` and a Spanish address.
4. Check that the order shows in Orders, and that the site's cart is empty on the next visit (it empties once Shopify reports the cart as ordered).

## Still to do

- Product webhook calling `revalidateTag("products")` so stock and price changes show without waiting for the cache (`src/lib/commerce/index.ts`).
- Several variants (lengths) on the product page: `AddToCart` takes the first variant today.
