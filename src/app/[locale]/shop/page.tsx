import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/container";
import { ProductGrid } from "@/components/product-card";
import { getProducts } from "@/lib/commerce";
import { localizedAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Shop" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates("/shop", locale),
  };
}

export default async function ShopPage() {
  const locale = await getLocale();
  const [t, products] = await Promise.all([getTranslations("Shop"), getProducts(locale)]);

  return (
    <Container className="pt-12 md:pt-20">
      <header className="mb-10 flex items-baseline justify-between gap-6 border-b border-line pb-5">
        <h1 className="font-semibold">
          {t("title")} <span className="font-normal">({products.length})</span>
        </h1>
        <p className="hidden sm:block">{t("description")}</p>
      </header>

      {products.length > 0 ? <ProductGrid products={products} eager /> : <p>{t("empty")}</p>}
    </Container>
  );
}
