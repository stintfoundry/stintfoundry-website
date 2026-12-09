import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/grid";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Pages.about" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates("/about", locale),
    openGraph: pageOpenGraph(locale, t("title"), t("description")),
  };
}

/** Short manifesto, filed as a process document. */
export default async function AboutPage() {
  const t = await getTranslations("Pages.about");

  return (
    <PageIntro
      title={t("title")}
      text={<p className="max-w-[36ch]">{t("body")}</p>}
      aside="STRAIGHTFORWARD, SIMPLE AND EFFECTIVE."
    />
  );
}
