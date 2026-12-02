import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { AccordionItem } from "@/components/accordion";
import { Price } from "@/components/price";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { VariantSelector } from "@/components/variant-selector";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProduct, getProducts, type Product } from "@/lib/commerce";
import { getFormatPrice } from "@/lib/format-price";
import { absoluteUrl, jsonLd, localizedAlternates } from "@/lib/seo";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/store-config";
import { currentYear } from "@/lib/year";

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

/** The info column sticks a little under the header, level with the gallery's thumbnails. */
const STICKY_TOP = "lg:top-[calc(var(--header-height)+2.5rem)]";

async function ProductDetails({ product }: { product: Product }) {
  const locale = await getLocale();
  const [t, allProducts, year, formatPrice] = await Promise.all([
    getTranslations("Product"),
    getProducts(locale),
    currentYear(),
    getFormatPrice(),
  ]);
  const shippingAmount = formatPrice(FREE_SHIPPING_THRESHOLD, { whole: true });

  const href = { pathname: "/products/[handle]", params: { handle: product.handle } } as const;
  const price = product.priceRange.minVariantPrice;
  const related = allProducts.filter((p) => p.handle !== product.handle).slice(0, 2);
  const [firstWord, ...rest] = product.title.split(" ");

  // At least two frames, so the layout holds; missing photos stay as placeholders.
  const gallery = [...product.images, null, null].slice(0, Math.max(2, product.images.length));

  return (
    // Gallery centered with room on the left, a wide gap, then the info column (after Nude Project).
    <div className="mx-auto max-w-[112rem] px-(--gutter) pb-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(19rem,25rem)] lg:gap-x-[clamp(3rem,7vw,9rem)] lg:pt-10 lg:pr-[clamp(2rem,6vw,7rem)] lg:pl-[clamp(2rem,8vw,10rem)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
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

      <ProductGallery
        images={gallery}
        alts={gallery.map((_, i) => t("imageAlt", { title: product.title, index: i + 1 }))}
        thumbLabels={gallery.map((_, i) => t("showImage", { index: i + 1 }))}
      />

      {/* Info panel */}
      <div className={`flex flex-col gap-12 pt-10 lg:sticky lg:self-start lg:pt-0 ${STICKY_TOP}`}>
        <div>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <h1 className="text-[clamp(1.375rem,1.9vw,2.25rem)] leading-none">
              <span className="font-semibold">{firstWord}</span>
              {rest.length > 0 && <span> {rest.join(" ")}</span>}
            </h1>
            <p className="text-meta font-semibold tabular-nums">©{year}</p>
          </div>
          <p className="mt-6 max-w-sm leading-relaxed">{product.description}</p>
        </div>

        <div className="space-y-6">
          <Price money={price} className="block text-[clamp(1rem,1.2vw,1.375rem)]" />
          <VariantSelector options={product.options} variants={product.variants} />
          <p className="text-meta">{t("freeShipping", { amount: shippingAmount })}</p>

          {related.length > 0 && (
            <section className="pt-6">
              <h2 className="mb-4">{t("completeTheLook")}</h2>
              <ul className="flex gap-2">
                {related.map((item) => (
                  <li key={item.id} className="w-[clamp(6.5rem,8vw,9rem)]">
                    <ProductCard product={item} sizes="8rem" imageClassName="aspect-square" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div>
          <AccordionItem title={t("specs")}>
            <p>{t("specsBody")}</p>
          </AccordionItem>
          <AccordionItem title={t("sizing")}>
            <p>{t("sizingBody")}</p>
            <Link href="/size-guide" className="inline-block underline underline-offset-2">
              {t("sizeGuideLink")}
            </Link>
          </AccordionItem>
          <AccordionItem title={t("care")}>
            <p>{t("careBody")}</p>
          </AccordionItem>
          <AccordionItem title={t("shippingTerms")}>
            <p>{t("shippingBody", { amount: shippingAmount })}</p>
            <p className="flex gap-4">
              <Link href="/shipping" className="underline underline-offset-2">
                {t("shippingLink")}
              </Link>
              <Link href="/legal/returns" className="underline underline-offset-2">
                {t("returnsLink")}
              </Link>
            </p>
          </AccordionItem>
        </div>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-[112rem] px-(--gutter) lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(19rem,25rem)] lg:gap-x-[clamp(3rem,7vw,9rem)] lg:pt-10 lg:pr-[clamp(2rem,6vw,7rem)] lg:pl-[clamp(2rem,8vw,10rem)]">
      <div className="-mx-(--gutter) aspect-[4/5] bg-placeholder lg:mx-0 lg:ml-[calc(clamp(3.5rem,4.2vw,4.75rem)+clamp(1rem,1.6vw,1.75rem))]" />
      <div className="space-y-4 pt-10 lg:pt-0">
        <div className="h-8 w-2/3 bg-placeholder" />
        <div className="h-4 w-1/3 bg-placeholder" />
      </div>
    </div>
  );
}
