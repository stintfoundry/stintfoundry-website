import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import editorialImage from "@/assets/editorial.jpg";
import { Container } from "@/components/container";
import { Hero } from "@/components/hero";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { Link } from "@/i18n/navigation";
import { getProducts } from "@/lib/commerce";
import { jsonLd, localizedAlternates, siteUrl } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: localizedAlternates("/", locale) };
}

const textLink =
  "underline decoration-1 underline-offset-4 transition-opacity duration-150 ease-out hover:opacity-60";

/*
 * Order follows the reference stores (Emestudios, Nude Project and co.):
 * campaign hero, new in, categories, an editorial block, then the newsletter in the footer.
 */
export default async function HomePage() {
  const locale = await getLocale();
  const [t, meta, products] = await Promise.all([
    getTranslations("Home"),
    getTranslations("Metadata"),
    getProducts(locale),
  ]);

  const chainImage = products.find((p) => p.tags.includes("chain"))?.images[1] ?? null;

  const categories = [
    { label: t("chains"), image: chainImage },
    { label: t("pendants"), image: null },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: meta("siteName"),
          url: siteUrl,
        })}
      />

      <Hero />

      <section className="pt-20 md:pt-32" aria-labelledby="new-in">
        <Container>
          <div className="mb-8 flex items-baseline justify-between">
            <h2 id="new-in" className="font-semibold">
              {t("newIn")}
            </h2>
            <Link href="/shop" className={textLink}>
              {t("viewAll")}
            </Link>
          </div>
          <ProductGrid products={products.slice(0, 4)} />
        </Container>
      </section>

      <section className="pt-24 md:pt-40" aria-label={t("categories")}>
        <Container className="grid gap-2 md:grid-cols-2 md:gap-3">
          {categories.map((category) => (
            <Link key={category.label} href="/shop" className="group relative block">
              <ProductImage
                image={category.image}
                alt={category.label}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[4/5] md:aspect-[16/11]"
              />
              <span className="absolute bottom-0 left-0 p-4 font-semibold uppercase md:p-5">
                <span className="transition-opacity duration-150 ease-out group-hover:opacity-60">
                  {category.label}
                </span>
              </span>
            </Link>
          ))}
        </Container>
      </section>

      <section className="pt-24 md:pt-40">
        <Container className="grid items-end gap-8 md:grid-cols-2 md:gap-3">
          <div className="relative aspect-[4/5] overflow-hidden bg-placeholder md:aspect-[16/12]">
            <Image
              src={editorialImage}
              alt={t("editorialImageAlt")}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              placeholder="blur"
              className="object-cover object-[50%_35%]"
            />
          </div>
          <div className="md:pb-2 md:pl-[calc(var(--gutter)/2)]">
            <h2 className="text-[clamp(1.25rem,2vw,2.25rem)] leading-[1.04]">
              <span className="block font-semibold">{t("manifestoTitleTop")}</span>
              <span className="block">{t("manifestoTitleBottom")}</span>
            </h2>
            <p className="mt-8 max-w-sm leading-relaxed">{t("manifesto")}</p>
            <Link href="/about" className={`mt-8 inline-block ${textLink}`}>
              {t("aboutLink")}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
