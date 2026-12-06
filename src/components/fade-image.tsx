"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image that fades in once its pixels are ready, so photos never pop in.
 * Also catches images that finished loading (from cache) before React
 * hydrated, which would otherwise miss onLoad and stay hidden. Styles in
 * globals.css (.fade-image); without JavaScript images show straight away.
 */
export function FadeImage({ alt, className = "", onLoad, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      {...props}
      alt={alt}
      ref={(img) => {
        if (img?.complete && img.naturalWidth > 0) setLoaded(true);
      }}
      onLoad={(event) => {
        setLoaded(true);
        onLoad?.(event);
      }}
      data-loaded={loaded || undefined}
      className={`fade-image ${className}`}
    />
  );
}
