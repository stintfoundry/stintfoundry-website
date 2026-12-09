import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import homeImage from "@/assets/home.jpg";
import { LogoMark } from "@/components/brand";
import { NotifyForm } from "@/components/notify-form";
import { Link } from "@/i18n/navigation";
import { jsonLd, localizedAlternates, siteUrl } from "@/lib/seo";
import { SITE_LOCKED } from "@/lib/site-lock";
import { INSTAGRAM_URL } from "@/lib/store-config";
import { MARK_YEAR } from "@/lib/year";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: localizedAlternates("/", locale) };
}

/*
 * One screen: the ten rows between the menu bar and the footer bar. The checker sits on the bottom of row 3, and row 4 holds the name
 * (column 2), the claim (column 5) and the link to the shop (column 8), all on
 * one baseline. The year hangs under the name. On phones the blocks stack in
 * the same order. In waitlist mode (lib/site-lock.ts) column 8 holds the notify
 * form instead of the shop link, hanging from the same baseline; on phones
 * everything moves up a row or two to make room for it. A full-width hairline
 * runs under it all, in a row gap.
 * A page load straight onto the home (not a navigation inside the site) opens
 * with the intro: the mark alone in the middle, then the home rises in from the
 * footer hairline like the page transition (globals.css, "Home intro").
 */
/** Marks <html> for the intro and clears it when it ends. React doesn't run
    scripts it inserts on client navigations, so this only fires on a load. */
const INTRO_SCRIPT =
  'document.documentElement.setAttribute("data-intro","");var r=function(e){if(!e||e.animationName.indexOf("home-intro-out")===0){document.documentElement.removeAttribute("data-intro");removeEventListener("animationend",r)}};addEventListener("animationend",r);setTimeout(r,3000)';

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
          sameAs: [INSTAGRAM_URL],
        })}
      />

      {/* Full-screen photo behind everything; the rest turns white with a
          difference blend over it (globals.css, #home-bg). */}
      {/* <div id="home-bg" aria-hidden="true" className="fixed inset-0 -z-10 bg-ink">
        <Image
          src={homeImage}
          alt=""
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-[50%_30%]"
        />
      </div> */}

      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div aria-hidden="true" className="home-intro">
        <LogoMark className="home-intro-mark w-[clamp(4rem,7cqw,7.5rem)] text-ink" />
      </div>
      <div aria-hidden="true" className="home-intro-edge" />

      {/* The ten rows between the menu and the footer. */}
      <div className="home-content grid grid-cols-4 grid-rows-[repeat(10,var(--row))] gap-(--g) px-(--inset) py-(--g) md:grid-cols-12">
        <LogoMark
          className={`col-start-1 h-auto w-[clamp(3rem,4.6cqw,5.5rem)] self-end md:col-start-2 md:row-start-3 ${SITE_LOCKED ? "row-start-2" : "row-start-3"}`}
        />

        <div
          className={`relative col-span-4 col-start-1 self-end leading-[1.15] md:col-span-3 md:col-start-2 md:row-start-4 ${SITE_LOCKED ? "row-start-3" : "row-start-4"}`}
        >
          <h1>Stintfoundry Co.</h1>
          <p className="absolute top-full left-0">©{MARK_YEAR}</p>
        </div>

        <p
          className={`col-span-4 col-start-1 self-end leading-[1.15] md:col-span-3 md:col-start-5 md:row-start-4 ${SITE_LOCKED ? "row-start-4" : "row-start-6"}`}
        >
          {t("claim")}
        </p>

        {/* Under the text and the form, edge to edge, in the middle of a row
            gap: before row 8 (row 10 on phones, where the form sits lower). */}
        <span
          aria-hidden="true"
          className={`pointer-events-none col-span-full col-start-1 -mx-(--inset) -mt-[calc(0.5*var(--g)+0.5px)] h-px self-start bg-line ${SITE_LOCKED ? "row-start-10 md:row-start-8" : "row-start-8 md:row-start-6"}`}
        />

        {SITE_LOCKED ? (
          // One line tall, so the first line of the text sits on the same
          // baseline as the name and the claim; the rest of the text, the form
          // and, after signing up, the success message hang below it.
          <div className="relative col-span-4 col-start-1 row-start-5 h-[1.15em] self-end leading-[1.15] md:col-start-8 md:row-start-4">
            <div className="absolute top-0 left-0 w-full">
              <NotifyForm
                source="home"
                intro={<p className="max-w-[36ch]">{t("notify")}</p>}
                formClassName="pt-(--g)"
              />
            </div>
          </div>
        ) : (
          <div className="col-span-4 col-start-1 row-start-7 self-end leading-[1.15] md:col-span-3 md:col-start-8 md:row-start-4">
            <Link href="/shop" className="body-link">
              {t("heroCta")}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
