import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { AccordionItem } from "@/components/accordion";
import { AddToCart } from "@/components/add-to-cart";
import { BackLink } from "@/components/back-link";
import { NotifyForm } from "@/components/notify-form";
import { Price } from "@/components/price";
import { ProductGallery } from "@/components/product-gallery";
import { SpecStrip } from "@/components/spec-strip";
import { TrackOnView } from "@/components/posthog-consent";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProduct, getProducts, type Product } from "@/lib/commerce";
import { getFormatPrice } from "@/lib/format-price";
import { absoluteUrl, jsonLd, localizedAlternates, pageOpenGraph } from "@/lib/seo";
import { CURRENT_HEAT, FREE_SHIPPING_THRESHOLD } from "@/lib/store-config";
import { MARK_YEAR } from "@/lib/year";

/** The spec label above the accordion, hidden for now (components/spec-strip.tsx). */
const SHOW_SPEC_STRIP = false;

type Props = PageProps<"/[locale]/products/[handle]">;

export async function generateStaticParams() {
  const locale = (await rootLocale()) as Locale;
  const products = await getProducts(locale);
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const locale = await getLocale();
  const product = await getProduct(handle, locale);
  if (!product) return {};

  const description = product.seo.description ?? product.description;
  const href = { pathname: "/products/[handle]", params: { handle } } as const;

  return {
    title: product.seo.title ?? product.title,
    description,
    alternates: localizedAlternates(href, locale),
    openGraph: pageOpenGraph(
      locale,
      product.title,
      description,
      product.featuredImage ? [{ url: product.featuredImage.url }] : undefined,
    ),
  };
}

export default async function ProductPage({ params }: Props) {
  // Resolved before rendering so unknown handles return a real 404 status.
  const { handle } = await params;
  const locale = await getLocale();
  const product = await getProduct(handle, locale);

  if (!product) notFound();

  // No skeleton: the page arrives whole, inside the page transition.
  return <ProductDetails product={product} />;
}

/*
 * Exactly one screen between the menu bar and the footer bar, divided by a hairline down the middle
 * and across under the first row. Row 1: a back link, the product's own line, and its code and heat. Left: the photos filling the rest, from the left hairline to
 * the middle line (never past the side hairlines).
 * Right: the main block (title, price, description, buy button or notify form)
 * taking all the room left, and the accordions under it, one open at a time,
 * so the page never scrolls. On phones it all stacks and scrolls.
 */
async function ProductDetails({ product }: { product: Product }) {
  const locale = await getLocale();
  const [t, formatPrice] = await Promise.all([getTranslations("Product"), getFormatPrice()]);
  const shippingAmount = formatPrice(FREE_SHIPPING_THRESHOLD, { whole: true });

  const href = { pathname: "/products/[handle]", params: { handle: product.handle } } as const;
  const price = product.priceRange.minVariantPrice;

  const lengths = product.options.find((o) => o.values.length > 0)?.values ?? [];
  const sellable = product.variants.some((v) => v.availableForSale);
  const specs = [
    { label: t("weight"), value: product.weightGrams ? `${product.weightGrams} G` : "TBD" },
    ...(lengths.length > 0 ? [{ label: t("length"), value: lengths.join(" / ") }] : []),
    { label: t("material"), value: t("materialBody") },
    { label: t("resists"), value: t("resistsBody") },
  ];

  // Under the buy button (or the notify form): what shipping costs, with the
  // shipping and returns pages.
  const shippingNote = (
    <div className="leading-[1.3]">
      <p>{t("shippingBody", { amount: shippingAmount })}</p>
      <p className="flex flex-wrap gap-x-4">
        <Link href="/shipping" className="body-link">
          {t("shippingLink")}
        </Link>
        <Link href="/legal/returns" className="body-link">
          {t("returnsLink")}
        </Link>
      </p>
    </div>
  );

  const details = [
    {
      label: t("specs"),
      value: (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6">
          {specs.map((spec) => (
            <div key={spec.label} className="col-span-2 grid grid-cols-subgrid">
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    { label: t("careLabel"), value: t("careBody") },
  ];

  // Full-width hairline at the top of a grid row. Every other item has an
  // explicit column so it can sit over these instead of being pushed aside.
  const line = "pointer-events-none col-span-full -mx-(--inset) h-px self-start bg-line";

  return (
    <section className="relative grid grid-cols-4 gap-x-(--g) px-(--inset) [--col:calc((100cqw-2*var(--inset)-11*var(--g))/12)] md:h-[calc(100svh-2*var(--bar))] md:grid-cols-12 md:grid-rows-[auto_minmax(0,1fr)_auto]">
      <TrackOnView
        event="product_viewed"
        properties={{
          handle: product.handle,
          code: product.code,
          price: Number(price.amount),
          currency: price.currencyCode,
          sellable,
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
          sku: product.code ?? undefined,
          description: product.description,
          image: product.images.map((image) => image.url),
          brand: { "@type": "Brand", name: "Stint Foundry" },
          offers: {
            "@type": "Offer",
            url: absoluteUrl(href, locale),
            price: price.amount,
            priceCurrency: price.currencyCode,
            availability: product.availableForSale
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
          },
        })}
      />

      {/* Hairlines: down the middle and under row 1 (on phones also above the
          main block; on desktop the accordions draw their own). */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-line md:block"
      />
      <span aria-hidden="true" className={`${line} row-start-2`} />
      <span aria-hidden="true" className={`${line} row-start-3 md:hidden`} />

      {/* Row 1: back to where the visitor came from (or the shop) on the
          left, the product's line, and its code and heat top right. */}
      <div className="col-span-2 col-start-1 row-start-1 self-start py-(--g) leading-[1.3] md:col-span-3 md:col-start-2">
        <BackLink fallback="/shop" />
      </div>
      {product.tagline && (
        <p className="hidden self-start py-(--g) leading-[1.3] md:col-span-3 md:col-start-8 md:row-start-1 md:block">
          {product.tagline}
        </p>
      )}
      <div className="col-span-2 col-start-3 row-start-1 self-start justify-self-end py-(--g) text-right leading-[1.3] md:col-span-2 md:col-start-10">
        <p>{product.code}</p>
        <p>{CURRENT_HEAT}</p>
      </div>

      {/* Left, rows 2 and 3: photos from the left hairline to the middle line. */}
      <ProductGallery
        images={product.images}
        title={product.title}
        className="relative col-span-4 col-start-1 row-start-2 mx-[calc(var(--m)-var(--inset))] my-(--g) md:col-span-6 md:col-start-1 md:row-span-2 md:row-start-2 md:my-0 md:mr-[calc(-0.5*var(--g))]"
      />

      {/* Right, row 2: the main block, with title, price, description and the
          buy button (or, in production, the notify form). Scrolls on its own
          if an open accordion below leaves it short of room. */}
      <div className="col-span-4 col-start-1 row-start-3 [scrollbar-width:none] space-y-(--g) py-[calc(1.5*var(--g))] md:col-start-8 md:row-start-2 md:min-h-0 md:overflow-y-auto">
        <div>
          <h1 className="text-[2rem] leading-none font-medium tracking-display">{product.title}</h1>
          <Price money={price} className="mt-2 block text-[0.875rem] leading-[1.3]" />
        </div>
        <p className="max-w-[56ch]">{product.description}</p>
        {sellable ? (
          <div className="space-y-3 pt-(--g)">
            <AddToCart product={product} />
            {shippingNote}
          </div>
        ) : (
          <div className="space-y-3 pt-(--g)">
            <div>
              <p>{t("comingSoon")}</p>
              <p className="max-w-[40ch]">{t("notifyText")}</p>
            </div>
            <NotifyForm
              product={[product.code, product.title].filter(Boolean).join(" ")}
              // One adjustable size: only ask when there is a real choice.
              lengths={lengths.length > 1 ? lengths : []}
            />
            {shippingNote}
          </div>
        )}
      </div>

      {/* Right, row 3: specs, care and shipping. Hairlines across the whole
          block, text on the grid; one open at a time. */}
      <div className="col-span-4 col-start-1 row-start-4 -mx-(--inset) md:col-span-6 md:col-start-7 md:row-start-3 md:mr-[calc(-1*var(--inset))] md:ml-[calc(-0.5*var(--g))]">
        {SHOW_SPEC_STRIP && (
          <SpecStrip
            code={product.code}
            cells={[
              { label: t("material"), value: t("materialBody") },
              { label: t("length"), value: lengths.length > 0 ? lengths.join(" / ") : "TBD" },
              { label: t("resists"), value: t("resistsBody") },
            ]}
            heat={CURRENT_HEAT}
            year={MARK_YEAR}
          />
        )}
        {details.map(({ label, value }) => (
          <AccordionItem
            key={label}
            title={label}
            name="product-details"
            inset="px-(--inset) md:pr-[calc(var(--inset)+var(--col)+var(--g))] md:pl-[calc(var(--col)+1.5*var(--g))]"
          >
            {value}
          </AccordionItem>
        ))}
      </div>
    </section>
  );
}
