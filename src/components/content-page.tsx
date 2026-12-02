import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppPathname } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/seo";
import { Container } from "./container";

type PageKey =
  | "about"
  | "contact"
  | "faq"
  | "sizeGuide"
  | "shipping"
  | "legalNotice"
  | "privacy"
  | "cookies"
  | "terms"
  | "returns";

/**
 * Builds a simple text page (title + intro) with localized metadata.
 * Used for pages whose real content is still to be written.
 */
export function contentPage(key: PageKey, pathname: Exclude<AppPathname, "/products/[handle]">) {
  async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocale();
    const t = await getTranslations({ locale, namespace: `Pages.${key}` });
    return {
      title: t("title"),
      description: t("description"),
      alternates: localizedAlternates(pathname, locale),
    };
  }

  async function Page() {
    const t = await getTranslations(`Pages.${key}`);
    const pages = await getTranslations("Pages");

    return (
      <Container className="pt-12 md:pt-20">
        <article className="max-w-2xl">
          <h1 className="text-[clamp(1.25rem,2vw,2rem)] leading-none font-semibold">
            {t("title")}
          </h1>
          <p className="mt-6 max-w-md leading-relaxed">{t("description")}</p>
          <p className="mt-10 border-t border-line pt-5">{pages("inProgress")}</p>
        </article>
      </Container>
    );
  }

  return { generateMetadata, Page };
}
