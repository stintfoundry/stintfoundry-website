"use client";

import { useEffect, useRef } from "react";

/**
 * Looping background video for the hero. Muted and inline so phones autoplay it;
 * with reduced motion it stays on the poster frame instead of playing.
 * Once the video can paint its first frame, it marks #hero as ready so the
 * entrance animations start together instead of the text arriving before the image.
 */
export function HeroVideo({ label, className }: { label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const hero = video.closest("section");
    const markReady = () => hero?.setAttribute("data-ready", "");
    // Never hold the hero back for long on a slow connection.
    const fallback = window.setTimeout(markReady, 3000);
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) markReady();
    video.addEventListener("loadeddata", markReady, { once: true });
    video.addEventListener("error", markReady, { once: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reduce.matches) video.pause();
      else video.play().catch(() => {});
    };
    sync();
    reduce.addEventListener("change", sync);
    return () => {
      window.clearTimeout(fallback);
      video.removeEventListener("loadeddata", markReady);
      video.removeEventListener("error", markReady);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  return (
    <video
      ref={ref}
      src="/videos/hero.mp4"
      poster="/videos/hero-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      role="img"
      aria-label={label}
      className={className}
    />
  );
}
