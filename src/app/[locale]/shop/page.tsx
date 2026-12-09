import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { BackLink } from "@/components/back-link";
import { Grid } from "@/components/grid";
import { ProductCard } from "@/components/product-card";
import { getProducts } from "@/lib/commerce";
import { CURRENT_HEAT } from "@/lib/store-config";
import { MARK_YEAR } from "@/lib/year";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Shop" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates("/shop", locale),
    openGraph: pageOpenGraph(locale, t("title"), t("description")),
  };
}

/** Back, "Items (n)" and the heat, then small photos in columns 2–11: five across (two columns each), two on phones. */
export default async function ShopPage() {
  const locale = await getLocale();
  const [t, products] = await Promise.all([getTranslations("Shop"), getProducts(locale)]);

  return (
    <Grid className="gap-y-(--row) pt-(--page-top) pb-[calc(2*var(--row))]">
      <div className="col-span-4 flex justify-between md:col-span-10 md:col-start-2 md:grid md:grid-cols-subgrid">
        <BackLink fallback="/" className="md:col-span-3" />
        <h1 className="md:col-span-3">{t("items", { count: products.length })}</h1>
        <p className="md:col-span-4">
          {CURRENT_HEAT} ©{MARK_YEAR}
        </p>
      </div>
      {products.length > 0 ? (
        <ul className="col-span-4 grid grid-cols-subgrid gap-y-[calc(var(--row)+var(--g))] md:col-span-10 md:col-start-2">
          {products.map((product, i) => (
            <li key={product.id} className="col-span-2">
              <ProductCard
                product={product}
                preload={i === 0}
                eager={i > 0 && i < 5}
                sizes="(min-width: 768px) 15vw, 45vw"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="col-span-4">{t("empty")}</p>
      )}
    </Grid>
  );
}
