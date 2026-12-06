"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/commerce";

/**
 * Product photos filling their grid area (`className` places it). On desktop
 * the photos are a vertical stack that snaps one photo at a time: each scroll
 * gesture over them (wheel or trackpad) moves exactly one photo, and a column of thumbnails on
 * the right shows where you are and jumps to any photo. On phones they are a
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
  // or previous photo, and the rest (a trackpad's momentum) are ignored until
  // the wheel has been quiet for a moment. At either end it lets the page have it.
  useEffect(() => {
    const el = stack.current;
    if (!el || count < 2) return;
    let locked = false;
    let travel = 0;
    let quiet: number | undefined;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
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
    <div className={className}>
      {/* Phones: swipeable row of squares. */}
      <ul className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto md:hidden">
        {images.map((image, i) => (
          <li key={image.url} className="relative aspect-square w-full shrink-0 snap-start">
            <Image
              src={image.url}
              alt={alt(i)}
              fill
              sizes="100vw"
              preload={i === 0}
              className="object-cover"
            />
          </li>
        ))}
      </ul>

      {/* Desktop: one photo per block height, snapping as you scroll. */}
      <div
        ref={stack}
        onScroll={(e) =>
          setIndex(Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight))
        }
        className="absolute inset-0 hidden snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto overscroll-contain md:block"
      >
        {images.map((image, i) => (
          <div key={image.url} className="relative h-full snap-start snap-always">
            <Image
              src={image.url}
              alt={alt(i)}
              fill
              sizes="50vw"
              preload={i === 0}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        // Flush with the right edge of the photos, hairline borders shared
        // between neighbours, the current one at full strength.
        <ul className="absolute top-1/2 right-0 hidden -translate-y-1/2 flex-col md:flex">
          {images.map((image, i) => (
            <li key={image.url} className="-mt-px first:mt-0">
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={t("imageAlt", { title, index: i + 1 })}
                aria-current={i === index || undefined}
                className="group relative block aspect-square w-[clamp(2rem,2.8cqw,3rem)] cursor-pointer border border-line bg-canvas"
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover opacity-50 transition-opacity duration-150 ease-out group-hover:opacity-100 group-aria-current:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
