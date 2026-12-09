"use client";

import { useTranslations } from "next-intl";
import { FadeImage } from "./fade-image";
import { useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/commerce";

/**
 * Product photos filling their grid area (`className` places it). On desktop
 * the photos are a vertical stack that snaps one photo at a time: each scroll
 * gesture over them (wheel or trackpad) moves exactly one photo, and a column of thumbnails on
 * the right, behind a hairline from top to bottom, shows where you are and
 * jumps to any photo; the thumbnails stack from the top, split by hairlines. On phones they are a
 * swipeable row of squares. The block has its size before any photo loads, so
 * nothing shifts.
 */
export function ProductGallery({
  images,
  title,
  className = "",
}: {
  images: ProductImage[];
  title: string;
  className?: string;
}) {
  const t = useTranslations("Product");
  const stack = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;
  const alt = (i: number) => images[i]?.altText ?? t("imageAlt", { title, index: i + 1 });

  const show = (i: number) => {
    const el = stack.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: i * el.clientHeight, behavior: reduce ? "auto" : "smooth" });
  };

  // One photo per gesture: the first wheel events of a gesture move to the next
  // or previous photo, and the rest (a trackpad's momentum) are ignored. The
  // lock ends when the wheel has been quiet for a moment, or as soon as a new
  // gesture starts while the momentum is still running out: momentum only ever
  // slows down, so wheel deltas growing again mean a fresh swipe (or a fresh
  // spin of the wheel). At either end it lets the page have it.
  useEffect(() => {
    const el = stack.current;
    if (!el || count < 2) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    let locked = false;
    let lockedAt = 0;
    let last = 0;
    let travel = 0;
    let quiet: number | undefined;

    const onWheel = (event: WheelEvent) => {
      if (!desktop.matches || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const size = Math.abs(event.deltaY);
      if (locked && performance.now() - lockedAt > 250 && size > last * 1.5 + 4) {
        locked = false;
        travel = 0;
      }
      last = size;
      const current = Math.round(el.scrollTop / el.clientHeight);
      const target = current + Math.sign(event.deltaY);
      if (!locked && (target < 0 || target >= count)) return;
      event.preventDefault();

      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        locked = false;
        travel = 0;
      }, 180);
      if (locked) return;

      travel += event.deltaY;
      if (Math.abs(travel) < 20) return;
      locked = true;
      lockedAt = performance.now();
      show(target);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(quiet);
    };
  }, [count]);

  if (count === 0) {
    return (
      <div className={className}>
        <div className="relative aspect-square w-full bg-placeholder md:absolute md:inset-0 md:aspect-auto">
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
            IMAGE_PENDING
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`[--thumb:clamp(2.5rem,3.6cqw,4rem)] ${className}`}>
      {/* One set of photos for both layouts, so each is downloaded once: a
          swipeable row of squares on phones, a vertical stack snapping one
          photo per block height on desktop. */}
      <div
        ref={stack}
        onScroll={(e) =>
          setIndex(Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight))
        }
        className={`flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto md:absolute md:top-px md:bottom-0 md:left-0 md:block ${count > 1 ? "md:right-(--thumb)" : "md:right-0"} md:snap-y md:overflow-x-hidden md:overflow-y-auto md:overscroll-contain`}
      >
        {images.map((image, i) => (
          <div
            key={image.url}
            className="relative aspect-square w-full shrink-0 snap-start snap-always md:aspect-auto md:h-full"
          >
            <FadeImage
              src={image.url}
              alt={alt(i)}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              preload={i === 0}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        // A column flush with the right edge, from top to bottom, behind a
        // hairline (it and the photos start a pixel down, under the row's
        // hairline, so they never cover it); the thumbnails stack from its top, each closed by a
        // hairline, the current one at full strength. Same lines as the grid.
        <ul className="absolute top-px right-0 bottom-0 hidden w-(--thumb) flex-col border-l border-line md:flex">
          {images.map((image, i) => (
            <li key={image.url} className="border-b border-line">
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={t("imageAlt", { title, index: i + 1 })}
                aria-current={i === index || undefined}
                className="group relative block aspect-square w-full cursor-pointer bg-canvas"
              >
                <span className="ease absolute inset-0 opacity-50 transition-opacity duration-150 group-hover:opacity-100 group-aria-current:opacity-100">
                  <FadeImage src={image.url} alt="" fill sizes="64px" className="object-cover" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
