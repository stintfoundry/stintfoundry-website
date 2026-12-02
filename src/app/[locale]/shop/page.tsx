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
    <Container className="py-16 md:py-24">
      <header className="mb-12 max-w-2xl">
        <h1 className="text-4xl md:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg text-muted">{t("description")}</p>
      </header>

      {products.length > 0 ? (
        <ProductGrid products={products} eager />
      ) : (
        <p className="text-muted">{t("empty")}</p>
      )}
    </Container>
  );
}
