import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { AccordionItem } from "@/components/accordion";
import { AddToCart } from "@/components/add-to-cart";
import { Grid } from "@/components/grid";
import { NotifyForm } from "@/components/notify-form";
import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-image";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProduct, getProducts, type Product } from "@/lib/commerce";
import { getFormatPrice } from "@/lib/format-price";
import { absoluteUrl, jsonLd, localizedAlternates } from "@/lib/seo";
import { CURRENT_DROP, FREE_SHIPPING_THRESHOLD } from "@/lib/store-config";
import { MARK_YEAR } from "@/lib/year";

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
    openGraph: {
      title: product.title,
      description,
      images: product.featuredImage ? [{ url: product.featuredImage.url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  // Resolved before rendering so unknown handles return a real 404 status.
  const { handle } = await params;
  const locale = await getLocale();
  const product = await getProduct(handle, locale);

  if (!product) notFound();

  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails product={product} />
    </Suspense>
  );
}

/**
 * The column sticks where it starts and runs down to the bottom margin, so the
 * accordions sit on the bottom crosshairs and stay there while the photos scroll.
 */
const STICKY =
  "md:sticky md:top-[calc(var(--bar)+var(--pdp-top))] md:h-[calc(100svh-2*var(--bar)-var(--pdp-top))]";

/*
 * Photos stacked in columns 2–6 (a swipeable row on phones), one row higher
 * than other pages. Columns 8–11 stick beside them: code, drop, name and price
 * with the buy button (or, while in production, the notify form) at the top,
 * and description, specs, care and shipping as accordions at the bottom.
 */
async function ProductDetails({ product }: { product: Product }) {
  const locale = await getLocale();
  const [t, formatPrice] = await Promise.all([getTranslations("Product"), getFormatPrice()]);
  const shippingAmount = formatPrice(FREE_SHIPPING_THRESHOLD, { whole: true });

  const href = { pathname: "/products/[handle]", params: { handle: product.handle } } as const;
  const price = product.priceRange.minVariantPrice;

  // At least two frames, so the layout holds; missing photos stay as placeholders.
  const gallery = [...product.images, null, null].slice(0, Math.max(2, product.images.length));

  const lengths = product.options.find((o) => o.values.length > 0)?.values ?? [];
  const sellable = product.variants.some((v) => v.availableForSale);
  const specs = [
    { label: t("weight"), value: product.weightGrams ? `${product.weightGrams} G` : "TBD" },
    ...(lengths.length > 0 ? [{ label: t("length"), value: lengths.join(" / ") }] : []),
    { label: t("material"), value: t("materialBody") },
    { label: t("resists"), value: t("resistsBody") },
  ];

  const details = [
    { label: t("description"), value: product.description },
    { label: t("careLabel"), value: t("careBody") },
    {
      label: t("shippingLabel"),
      value: (
        <>
          {t("shippingBody", { amount: shippingAmount })}{" "}
          <Link href="/shipping" className="body-link">
            {t("shippingLink")}
          </Link>{" "}
          <Link href="/legal/returns" className="body-link">
            {t("returnsLink")}
          </Link>
        </>
      ),
    },
  ];

  return (
    <Grid className="gap-y-[calc(var(--row)+var(--g))] pt-(--pdp-top) pb-[calc(2*var(--row))] [--pdp-top:calc(var(--row)+2*var(--g))]">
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

      <ul className="col-span-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-(--g) overflow-x-auto md:col-span-5 md:col-start-2 md:flex-col md:overflow-visible">
        {gallery.map((image, i) => (
          <li key={i} className="w-full shrink-0 snap-start">
            <ProductImage
              image={image}
              alt={t("imageAlt", { title: product.title, index: i + 1 })}
              sizes="(min-width: 768px) 40vw, 100vw"
              preload={i === 0}
              className="aspect-[4/5]"
            />
          </li>
        ))}
      </ul>

      <div
        className={`col-span-4 flex flex-col gap-(--row) md:col-start-8 md:self-start ${STICKY}`}
      >
        <div className="space-y-(--g)">
          <div>
            <div className="flex justify-between gap-4">
              <p>{product.code}</p>
              <p>
                {CURRENT_DROP} ©{MARK_YEAR}
              </p>
            </div>
            <h1>{product.title}</h1>
            <Price money={price} />
          </div>
          {sellable ? (
            <AddToCart product={product} />
          ) : (
            <div className="space-y-3">
              <div>
                <p>{t("comingSoon")}</p>
                <p className="max-w-[40ch]">{t("notifyText")}</p>
              </div>
              <NotifyForm
                product={[product.code, product.title].filter(Boolean).join(" ")}
                // One adjustable size: only ask when there is a real choice.
                lengths={lengths.length > 1 ? lengths : []}
              />
            </div>
          )}
        </div>

        <div className="md:mt-auto">
          {[
            details[0],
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
            ...details.slice(1),
          ].map(({ label, value }) => (
            <AccordionItem key={label} title={label}>
              <div>{value}</div>
            </AccordionItem>
          ))}
        </div>
      </div>
    </Grid>
  );
}

function ProductSkeleton() {
  return (
    <Grid className="pt-[calc(var(--row)+2*var(--g))]">
      <div className="col-span-4 aspect-[4/5] bg-placeholder md:col-span-5 md:col-start-2" />
    </Grid>
  );
}
