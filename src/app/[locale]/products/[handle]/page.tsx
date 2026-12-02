import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { Container } from "@/components/container";
import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-image";
import { VariantSelector } from "@/components/variant-selector";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProduct, getProducts, type Product } from "@/lib/commerce";
import { absoluteUrl, jsonLd, localizedAlternates } from "@/lib/seo";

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

async function ProductDetails({ product }: { product: Product }) {
  const locale = await getLocale();
  const t = await getTranslations("Product");
  const handle = product.handle;
  const href = { pathname: "/products/[handle]", params: { handle } } as const;
  const price = product.priceRange.minVariantPrice;

  return (
    <Container className="grid gap-10 py-10 md:grid-cols-[3fr_2fr] md:gap-16 md:py-16">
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

      <ul className="grid gap-4">
        {product.images.map((image, i) => (
          <li key={`${image.url}-${i}`}>
            <ProductImage
              image={image}
              alt={t("imageAlt", { title: product.title, index: i + 1 })}
              sizes="(min-width: 768px) 60vw, 100vw"
              preload={i === 0}
            />
          </li>
        ))}
      </ul>

      <div className="md:sticky md:top-10 md:self-start">
        <h1 className="text-3xl md:text-4xl">{product.title}</h1>
        <Price money={price} className="mt-2 block text-xl text-muted" />
        <p className="mt-6 max-w-prose">{product.description}</p>

        <div className="mt-8">
          <VariantSelector options={product.options} variants={product.variants} />
        </div>

        <section className="mt-10 border-t border-line pt-6">
          <h2 className="text-muted">{t("details")}</h2>
          <p className="mt-2">{t("material")}</p>
          <Link href="/size-guide" className="mt-4 inline-block underline underline-offset-4">
            {t("sizeGuideLink")}
          </Link>
        </section>
      </div>
    </Container>
  );
}

function ProductSkeleton() {
  return (
    <Container className="grid gap-10 py-10 md:grid-cols-[3fr_2fr] md:gap-16 md:py-16">
      <div className="aspect-[4/5] bg-surface" />
      <div className="space-y-4">
        <div className="h-10 w-2/3 bg-surface" />
        <div className="h-6 w-1/4 bg-surface" />
      </div>
    </Container>
  );
}
