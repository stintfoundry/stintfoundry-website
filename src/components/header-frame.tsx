"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * The header sticks to the top on every page, so the menu is always reachable.
 * On the home page it is transparent with steel text while it sits over the hero,
 * and turns solid once the hero has scrolled out from under it.
 */
export function HeaderFrame({ children }: { children: ReactNode }) {
  const isHome = usePathname() === "/";
  const ref = useRef<HTMLElement>(null);
  // Assume the page loads at the top so the first paint matches the hero.
  const [heroBehind, setHeroBehind] = useState(isHome);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const header = ref.current;
    if (!isHome || !hero || !header) {
      setHeroBehind(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setHeroBehind(entry.isIntersecting),
      // Only the part of the hero below the header counts.
      { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  return (
    <header
      ref={ref}
      data-over-hero={heroBehind || undefined}
      // Stays in place during page transitions (see globals.css).
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-30 border-b border-line bg-canvas text-ink transition-[background-color,color,border-color] duration-200 ease-out data-over-hero:border-transparent data-over-hero:bg-transparent data-over-hero:text-canvas"
    >
      {children}
    </header>
  );
}
