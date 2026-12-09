import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { LogoMark } from "@/components/brand";
import { FadeImage } from "@/components/fade-image";
import { NotifyForm } from "@/components/notify-form";
import { Link } from "@/i18n/navigation";
import { jsonLd, localizedAlternates, siteUrl } from "@/lib/seo";
import { SITE_LOCKED } from "@/lib/site-lock";
import { INSTAGRAM_URL } from "@/lib/store-config";
import { MARK_YEAR } from "@/lib/year";
import homeImage from "@/assets/home-chain-snow.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: localizedAlternates("/", locale) };
}

/*
 * The first screen: the checker sits on the bottom of row 3, and row 4 holds
 * the name (column 2), the claim (column 5) and the button to the shop
 * (column 8), all on one baseline. The year hangs under the name. On phones the
 * mark, the name and the claim share one row, on one bottom line: the mark in
 * column 1, the name from column 2 and the claim flush right, with the button
 * further down. In waitlist
 * mode (lib/site-lock.ts) column 8 holds the notify form instead of the button,
 * hanging from the same baseline; on phones everything moves up a row and the
 * form hangs from the row right under the mark, the name and the claim. Under it all
 * runs a full-width hairline, always two gaps below the form or the button,
 * and from it down to the footer bar the photo fills the rest of the screen,
 * between the side hairlines and cropped around its centre. No scroll.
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

      {/* Exactly one screen between the bars. The first rows are fixed, so the
          mark, the name and the claim keep their places; the form (or the
          button) takes what it needs and the photo fills the rest. */}
      <div
        className={`home-content grid min-h-[calc(100svh-2*var(--bar))] grid-cols-4 gap-(--g) px-(--inset) pt-(--g) md:grid-cols-12 ${SITE_LOCKED ? "grid-rows-[repeat(4,var(--row))_auto_minmax(0,1fr)] md:grid-rows-[repeat(4,var(--row))_auto_minmax(0,1fr)]" : "grid-rows-[repeat(6,var(--row))_minmax(0,1fr)] md:grid-rows-[repeat(4,var(--row))_minmax(0,1fr)]"}`}
      >
        <LogoMark
          className={`col-start-1 h-auto w-[clamp(3rem,4.6cqw,5.5rem)] self-end md:col-start-2 md:row-start-3 ${SITE_LOCKED ? "row-start-3" : "row-start-4"}`}
        />

        <div
          className={`relative col-span-2 col-start-2 self-end leading-[1.3] md:col-span-3 md:col-start-2 md:row-start-4 ${SITE_LOCKED ? "row-start-3" : "row-start-4"}`}
        >
          <h1>Stintfoundry Co.</h1>
          <p className="absolute top-full left-0">©{MARK_YEAR}</p>
        </div>

        <p
          className={`col-span-1 col-start-4 self-end justify-self-end leading-[1.3] whitespace-nowrap md:col-span-3 md:col-start-5 md:row-start-4 md:justify-self-stretch md:whitespace-normal ${SITE_LOCKED ? "row-start-3" : "row-start-4"}`}
        >
          {t("claim")}
        </p>

        {SITE_LOCKED ? (
          // Spans its fixed row and the flowing row after it: the padding drops
          // the first line of the text onto the row's bottom, the same baseline
          // as the name and the claim, and the rest of the text, the form and,
          // after signing up, the success message grow the row below.
          <div className="col-span-4 col-start-1 row-span-2 row-start-4 pt-[calc(var(--row)-1.3em)] leading-[1.3] md:col-start-8 md:row-start-4">
            <NotifyForm
              source="home"
              intro={<p className="max-w-[36ch]">{t("notify")}</p>}
              formClassName="pt-(--g)"
            />
          </div>
        ) : (
          // The button's label sits on the same baseline as the name and the
          // claim; the button itself pokes a few pixels into the gap below.
          <div className="col-span-4 col-start-1 row-start-6 -mb-[calc((1.5rem-1.3em)/2)] self-end leading-[1.3] md:col-span-3 md:col-start-8 md:row-start-4">
            <Link
              href="/shop"
              className="inline-flex h-6 items-center bg-ink px-2 whitespace-nowrap text-canvas transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              {t("heroCta")}
            </Link>
          </div>
        )}

        {/* The rest of the screen: a hairline two gaps under whatever sits
            above it (the form, the message once signed up, or the button), so
            it never touches it, and the photo filling everything from there to
            the footer bar, cropped around its centre. The line runs edge to
            edge; the photo runs from one side hairline to the other. */}
        <div
          className={`relative col-span-full col-start-1 -mx-[calc(var(--inset)-var(--m))] mt-(--g) ${SITE_LOCKED ? "row-start-6 md:row-start-6" : "row-start-7 md:row-start-5"}`}
        >
          <FadeImage
            src={homeImage}
            alt={t("imageAlt")}
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-[calc(-1*var(--m))] z-1 h-px w-[100cqw] bg-line"
          />
        </div>
      </div>
    </>
  );
}
