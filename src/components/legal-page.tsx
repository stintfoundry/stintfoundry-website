import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getLegalDoc, type LegalKey } from "@/content/legal";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LEGAL_UPDATED } from "@/lib/legal";
import { localizedAlternates, pageOpenGraph } from "@/lib/seo";
import { Grid } from "./grid";

type LegalPath =
  "/legal/notice" | "/legal/privacy" | "/legal/cookies" | "/legal/terms" | "/legal/returns";
type PageKey = "legalNotice" | "privacy" | "cookies" | "terms" | "returns";

const ALL: { href: LegalPath; key: PageKey }[] = [
  { href: "/legal/notice", key: "legalNotice" },
  { href: "/legal/privacy", key: "privacy" },
  { href: "/legal/cookies", key: "cookies" },
  { href: "/legal/terms", key: "terms" },
  { href: "/legal/returns", key: "returns" },
];

/**
 * A legal document on the grid: title, revision date and the other legal pages
 * in column 2, the text in columns 5 to 9. Headings stay uppercase like the
 * rest of the site; the running text is in sentence case so it can be read.
 */
export function legalPage(doc: LegalKey, key: PageKey, pathname: LegalPath) {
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
    const locale = (await getLocale()) as Locale;
    const pages = await getTranslations("Pages");
    const sections = getLegalDoc(doc, locale);

    return (
      <Grid className="gap-y-(--row) pt-(--page-top) pb-[calc(2*var(--row))]">
        <div className="col-span-4 space-y-(--g) md:col-span-3 md:col-start-2">
          <div>
            <h1 className="text-[2rem] leading-none font-medium tracking-display">
              {pages(`${key}.title`)}
            </h1>
            <p className="mt-2">REV {LEGAL_UPDATED}</p>
          </div>
          <ul>
            {ALL.filter((item) => item.key !== key).map((item) => (
              <li key={item.href}>
                {/* 24 px tall rows: big enough to tap without hitting the next one. */}
                <Link href={item.href} className="inline-block py-[4.5px] nav-link">
                  {pages(`${item.key}.title`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-4 space-y-8 md:col-span-5 md:col-start-5">
          {sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2>{section.heading}</h2>
              {section.body.map((block, i) =>
                Array.isArray(block) ? (
                  <ul key={i} className="max-w-[64ch] space-y-1 normal-case">
                    {block.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={i} className="max-w-[64ch] normal-case">
                    {block}
                  </p>
                ),
              )}
            </section>
          ))}
        </div>
      </Grid>
    );
  }

  return { generateMetadata, Page };
}
