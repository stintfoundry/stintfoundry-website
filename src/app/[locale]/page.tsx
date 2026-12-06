import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import homeImage from "@/assets/home.jpg";
import { LogoMark } from "@/components/brand";
import { Link } from "@/i18n/navigation";
import { jsonLd, localizedAlternates, siteUrl } from "@/lib/seo";
import { MARK_YEAR } from "@/lib/year";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: localizedAlternates("/", locale) };
}

/*
 * One screen: the ten rows between the menu bar and the footer bar. The checker sits on the bottom of row 3, and row 4 holds the name
 * (column 2), the claim (column 5) and the link to the shop (column 8), all on
 * one baseline. The year hangs under the name. On phones the blocks stack in
 * the same order.
 */
export default async function HomePage() {
  const [t, meta] = await Promise.all([getTranslations("Home"), getTranslations("Metadata")]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: meta("siteName"),
          url: siteUrl,
        })}
      />

      {/* Full-screen photo behind everything; the rest turns white with a
          difference blend over it (globals.css, #home-bg). */}
      <div id="home-bg" aria-hidden="true" className="fixed inset-0 -z-10 bg-ink">
        <Image
          src={homeImage}
          alt=""
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-[50%_30%]"
        />
      </div>

      {/* The ten rows between the menu and the footer. */}
      <div className="home-content grid grid-cols-4 grid-rows-[repeat(10,var(--row))] gap-(--g) px-(--inset) py-(--g) md:grid-cols-12">
        <LogoMark className="col-start-1 row-start-3 h-auto w-[clamp(3rem,4.6cqw,5.5rem)] self-end md:col-start-2" />

        <div className="relative col-span-4 col-start-1 row-start-4 self-end leading-[1.15] md:col-span-3 md:col-start-2">
          <h1>Stintfoundry Co.</h1>
          <p className="absolute top-full left-0">©{MARK_YEAR}</p>
        </div>

        <p className="col-span-4 col-start-1 row-start-6 self-end leading-[1.15] md:col-span-3 md:col-start-5 md:row-start-4">
          {t("claim")}
        </p>

        <div className="col-span-4 col-start-1 row-start-7 self-end leading-[1.15] md:col-span-3 md:col-start-8 md:row-start-4">
          <Link href="/shop" className="body-link">
            {t("heroCta")}
          </Link>
        </div>
      </div>
    </>
  );
}
