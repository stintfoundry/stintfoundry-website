import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { BackLink } from "@/components/back-link";
import { Grid } from "@/components/grid";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";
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
 * Notify list, on the home page's columns: back in column 2; then the title,
 * large, and the line under it in columns 2 to 6, and the form in columns 8
 * to 10.
 */
export default async function NotifyPage() {
  const t = await getTranslations("Notify");

  return (
    <Grid className="gap-y-(--row) pt-(--page-top) pb-[calc(2*var(--row))]">
      <div className="col-span-4 md:col-span-10 md:col-start-2">
        <BackLink fallback="/" />
      </div>
      <div className="col-span-4 md:col-span-5 md:col-start-2">
        <h1 className="text-[clamp(2rem,3.1cqw,4rem)] leading-[0.95] font-medium tracking-display">
          {t("title")}
        </h1>
        <p className="mt-(--g) max-w-[36ch]">{t("text")}</p>
      </div>
      <div className="col-span-4 md:col-span-3 md:col-start-8">
        <NotifyForm />
      </div>
    </Grid>
  );
}
