import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { LogoMark } from "@/components/brand";
import { ArrowRight } from "@/components/arrow";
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
 * One screen, split by hairlines into cells. Desktop: the mark in column 2 at
 * the top of row 3; under it a band between two full-width hairlines with the
 * headline (columns 2–7, the one large type on the site) and, past the
 * vertical hairline in the gap before column 8, the button: to the shop, or in
 * waitlist mode (lib/site-lock.ts) to the notify page. The rest stays empty
 * down to a row of small type near the bottom: the name (column 2), the claim
 * (column 5) and the year (column 9). Phones: the mark, the band with the
 * headline, the button under it, and the name and the claim at the bottom; no
 * vertical hairline. No scroll.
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

      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div aria-hidden="true" className="home-intro">
        <LogoMark className="home-intro-mark w-[clamp(4rem,7cqw,7.5rem)] text-ink" />
      </div>
      <div aria-hidden="true" className="home-intro-edge" />

      <div className="home-content grid min-h-[calc(100svh-2*var(--bar))] grid-cols-4 grid-rows-[repeat(2,var(--row))_auto_minmax(0,1fr)_var(--row)_auto] gap-(--g) px-(--inset) py-(--g) md:grid-cols-12 md:grid-rows-[repeat(3,var(--row))_auto_minmax(0,1fr)_repeat(2,var(--row))]">
        <LogoMark className="col-start-1 row-start-2 h-auto w-[clamp(3rem,4.6cqw,5.5rem)] self-center md:col-start-2 md:row-start-3 md:self-start" />

        {/* Hairlines: across above and under the band, edge to edge, in the
            middle of the row gaps; down the gap before column 8 on desktop,
            from the menu hairline to the footer one. */}
        <span
          aria-hidden="true"
          className="pointer-events-none col-span-full col-start-1 row-start-3 -mx-(--inset) -mt-[calc(0.5*var(--g)+0.5px)] h-px self-start bg-line md:row-start-4"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none col-span-full col-start-1 row-start-4 -mx-(--inset) -mt-[calc(0.5*var(--g)+0.5px)] h-px self-start bg-line md:row-start-5"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none col-start-8 row-[1/-1] -my-(--g) -ml-[calc(0.5*var(--g)+0.5px)] hidden w-px justify-self-start bg-line md:block"
        />

        <p className="col-span-4 col-start-1 row-start-3 self-center py-[calc(0.5*var(--g))] text-[clamp(2rem,3.1cqw,4rem)] leading-[0.95] font-medium tracking-display md:col-span-6 md:col-start-2 md:row-start-4">
          {t("headline")}
        </p>

        {/* The band's right cell is the shop link: from the vertical hairline to
            the frame, between the two hairlines across. Fills in ink on hover.
            On phones it closes the page, already filled, down on the footer hairline. */}
        <Link
          href={SITE_LOCKED ? "/notify" : "/shop"}
          className="group col-span-4 col-start-1 row-start-6 -mx-[calc(1.75*var(--g))] -mb-(--g) flex items-center justify-between gap-[0.4em] bg-ink py-[calc(0.5*var(--g))] pr-(--g) pl-[calc(1.75*var(--g))] text-[clamp(2rem,3.1cqw,4rem)] leading-[0.95] font-medium tracking-display whitespace-nowrap text-canvas transition-colors duration-200 ease-out md:col-span-5 md:col-start-8 md:row-start-4 md:-my-[calc(0.5*var(--g)-0.5px)] md:mr-[calc(-1.75*var(--g))] md:-ml-[calc(0.5*var(--g)-0.5px)] md:justify-end md:bg-transparent md:text-ink md:hover:bg-ink md:hover:text-canvas md:focus-visible:bg-ink md:focus-visible:text-canvas"
        >
          {SITE_LOCKED ? t("notifyCta") : t("heroCta")}
          <ArrowRight className="w-[0.7em] transition-transform duration-200 ease-out group-hover:translate-x-[0.12em]" />
        </Link>

        <h1 className="col-span-2 col-start-1 row-start-5 self-end leading-[1.3] md:col-span-3 md:col-start-2 md:row-start-6">
          Stintfoundry Co.
          <span className="block md:hidden">©{MARK_YEAR}</span>
        </h1>
        <p className="col-span-2 col-start-3 row-start-5 self-end justify-self-end text-right leading-[1.3] md:col-span-3 md:col-start-5 md:row-start-6 md:justify-self-start md:text-left">
          {t("claim")}
        </p>
        <p className="col-span-2 col-start-9 row-start-6 hidden self-end leading-[1.3] md:block">
          ©{MARK_YEAR}
        </p>
      </div>
    </>
  );
}
