import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { AppPathname } from "@/i18n/routing";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { PageIntro } from "./grid";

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

type StaticPathname = Exclude<AppPathname, "/products/[handle]">;

/**
 * Builds a simple text page (title + intro) with localized metadata, on the
 * opening row of the grid. Used for pages whose real content is still to be
 * written. `links` lists related pages under the note (the legal notice links
 * the other legal pages, which have no place in the footer).
 */
export function contentPage(
  key: PageKey,
  pathname: StaticPathname,
  links: { href: StaticPathname; label: PageKey }[] = [],
) {
  async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocale();
    const t = await getTranslations({ locale, namespace: `Pages.${key}` });
    return {
      title: t("title"),
      description: t("description"),
      alternates: localizedAlternates(pathname, locale),
      openGraph: pageOpenGraph(locale, t("title"), t("description")),
    };
  }

  async function Page() {
    const t = await getTranslations(`Pages.${key}`);
    const pages = await getTranslations("Pages");

    return (
      <PageIntro
        title={t("title")}
        text={t("description")}
        aside={
          <>
            <p>{pages("inProgress")}</p>
            {links.length > 0 && (
              <ul className="mt-4 space-y-1">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="body-link">
                      {pages(`${link.label}.title`)}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        }
      />
    );
  }

  return { generateMetadata, Page };
}
