import { getTranslations } from "next-intl/server";
import Image from "next/image";
import type { CSSProperties } from "react";
import heroImage from "@/assets/hero.jpg";
import { Link } from "@/i18n/navigation";
import { currentYear } from "@/lib/year";
import { Checker, Crosshair, Lockup, TriangleBadge } from "./brand";

/*
 * Frame from the Figma hero: red marks on the gutter near the top and bottom,
 * the title resting on the lower mark line, the year row centered below it.
 * The top marks never rise into the header.
 */
const FRAME_TOP = "max(13.5%, calc(var(--header-height) + 1.5rem))";
const FRAME_BOTTOM = "86.4%";

const crosshairs: CSSProperties[] = [
  { left: "var(--gutter)", top: FRAME_TOP },
  { right: "var(--gutter)", top: FRAME_TOP },
  { left: "var(--gutter)", top: FRAME_BOTTOM },
  { right: "var(--gutter)", top: FRAME_BOTTOM },
];

const rise = (i: number) => ({ "--i": i }) as CSSProperties;

export async function Hero() {
  const [t, year] = await Promise.all([getTranslations("Home"), currentYear()]);

  return (
    <section
      id="hero"
      className="relative isolate -mt-(--header-height) h-[calc(100svh-var(--announcement-height))] min-h-[32rem] overflow-hidden bg-night text-canvas"
    >
      <Image
        src={heroImage}
        alt={t("heroImageAlt")}
        fill
        preload
        sizes="100vw"
        quality={80}
        placeholder="blur"
        className="hero-image -z-10 object-cover object-[15%_50%] md:object-[50%_45%]"
      />

      {crosshairs.map((style, i) => (
        <Crosshair
          key={i}
          style={style}
          className={`absolute w-[clamp(1.125rem,1.3vw,1.75rem)] -translate-y-1/2 ${
            "left" in style ? "-translate-x-1/2" : "translate-x-1/2"
          }`}
        />
      ))}

      {/* Title block, resting on the lower frame line */}
      <div className="absolute inset-x-0 bottom-[13.6%] flex items-end justify-between gap-8 px-(--gutter) pb-[clamp(1rem,1.8vw,2.25rem)]">
        <div>
          <TriangleBadge
            className="hero-rise mb-[clamp(0.75rem,1.2vw,1.5rem)] w-[clamp(2.5rem,3.4vw,4.5rem)]"
            style={rise(0)}
          />
          <h1 className="text-[clamp(1.5rem,2.5vw,3.25rem)] leading-[1.04]">
            <span className="hero-rise block font-semibold" style={rise(1)}>
              {t("heroTitleTop")}
            </span>
            <span className="hero-rise block" style={rise(2)}>
              {t("heroTitleBottom")}
            </span>
          </h1>
          <Link
            href="/shop"
            className="hero-rise mt-[clamp(1rem,1.6vw,1.75rem)] inline-block underline decoration-1 underline-offset-4 transition-opacity duration-150 ease-out hover:opacity-70"
            style={rise(3)}
          >
            {t("heroCta")}
          </Link>
        </div>

        <Lockup className="hidden h-auto w-[clamp(8rem,10vw,13rem)] shrink-0 md:block" />
      </div>

      {/* Year row, centered between the lower frame line and the bottom edge */}
      <div className="absolute inset-x-0 bottom-0 flex h-[13.6%] items-center gap-[0.8em] px-(--gutter)">
        <p className="tabular-nums">©{year}</p>
        <span aria-hidden="true">/</span>
        <Checker className="h-[0.8em] w-auto" />
      </div>
    </section>
  );
}
