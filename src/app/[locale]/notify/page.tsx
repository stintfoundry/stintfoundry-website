import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Grid } from "@/components/grid";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";
import { CURRENT_HEAT } from "@/lib/store-config";
import { MARK_YEAR } from "@/lib/year";
import { NotifyForm } from "@/components/notify-form";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Notify" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates("/notify", locale),
    openGraph: pageOpenGraph(locale, t("title"), t("description")),
    // A form page, not something to land on from search.
    robots: { index: false, follow: false },
  };
}

/**
 * Notify list, on the home page's columns: title and heat in column 2, the
 * line in column 5, the form in columns 8 to 10.
 */
export default async function NotifyPage() {
  const t = await getTranslations("Notify");

  return (
    <Grid className="gap-y-(--row) pt-(--page-top) pb-[calc(2*var(--row))]">
      <div className="col-span-4 md:col-span-3 md:col-start-2">
        <h1>{t("title")}</h1>
        <p>
          {CURRENT_HEAT} ©{MARK_YEAR}
        </p>
      </div>
      <p className="col-span-4 max-w-[36ch] md:col-span-3 md:col-start-5">{t("text")}</p>
      <div className="col-span-4 md:col-span-3 md:col-start-8">
        <NotifyForm />
      </div>
    </Grid>
  );
}
