import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/grid";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/store-config";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Pages.contact" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localizedAlternates("/contact", locale),
    openGraph: pageOpenGraph(locale, t("title"), t("description")),
  };
}

/** Title, a line on what to write about, and the email address. */
export default async function ContactPage() {
  const t = await getTranslations("Pages.contact");

  return (
    <PageIntro
      title={t("title")}
      text={t("description")}
      aside={
        <a href={`mailto:${CONTACT_EMAIL}`} className="body-link">
          {CONTACT_EMAIL}
        </a>
      }
    />
  );
}
