"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductImage as ProductImageType } from "@/lib/commerce";
import { ProductImage } from "./product-image";

/** Where stacked images stop when jumped to, and where the thumbnail rail sticks. */
const STICKY_TOP = "lg:top-[calc(var(--header-height)+2.5rem)]";

/**
 * Phones: a swipeable carousel with a counter.
 * Desktop: a sticky rail of thumbnails next to the stacked photos. Clicking a
 * thumbnail scrolls to that photo; the one in view is marked as current.
 */
export function ProductGallery({
  images,
  alts,
  thumbLabels,
}: {
  images: (ProductImageType | null)[];
  alts: string[];
  thumbLabels: string[];
}) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!window.matchMedia("(min-width: 64rem)").matches) return;

    // A photo counts as current while it crosses the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const item of items.current) if (item) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  function show(index: number) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    items.current[index]?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div className="lg:grid lg:grid-cols-[clamp(3.5rem,4.2vw,4.75rem)_minmax(0,1fr)] lg:items-start lg:gap-x-[clamp(1rem,1.6vw,1.75rem)]">
      <ul className={`hidden flex-col gap-2 lg:sticky lg:flex ${STICKY_TOP}`}>
        {images.map((image, i) => (
          <li key={image?.url ?? `placeholder-${i}`}>
            <button
              type="button"
              onClick={() => show(i)}
              aria-label={thumbLabels[i]}
              aria-current={active === i ? "true" : undefined}
              className="block w-full opacity-45 transition-[opacity,transform] duration-150 ease-out hover:opacity-80 active:scale-[0.97] aria-[current=true]:opacity-100"
            >
              <ProductImage image={image} alt="" sizes="5rem" className="aspect-[4/5]" />
            </button>
          </li>
        ))}
      </ul>

      <ul className="-mx-(--gutter) flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible">
        {images.map((image, i) => (
          <li
            key={image?.url ?? `placeholder-${i}`}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-index={i}
            className="relative w-full shrink-0 snap-start lg:scroll-mt-[calc(var(--header-height)+2.5rem)]"
          >
            <ProductImage
              image={image}
              alt={alts[i]}
              sizes="(min-width: 1024px) 50vw, 100vw"
              preload={i === 0}
              className="aspect-[4/5]"
            />
            {/* Swipe hint on phones */}
            <span className="absolute bottom-3 left-(--gutter) bg-canvas px-1.5 py-0.5 text-meta tabular-nums lg:hidden">
              {i + 1}/{images.length}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
