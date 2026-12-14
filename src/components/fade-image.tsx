"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * next/image that fades in once its pixels are ready, so photos never pop in.
 * Also catches images that finished loading (from cache) before React
 * hydrated, which would otherwise miss onLoad and stay hidden. Styles in
 * globals.css (.fade-image); without JavaScript images show straight away.
 * Preloaded images (the first one a page shows) skip the fade: it would hold
 * them hidden until React hydrates, the slowest part of the first paint.
 */
export function FadeImage({ alt, className = "", onLoad, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  if (props.preload || props.priority) {
    return <Image {...props} alt={alt} onLoad={onLoad} className={className} />;
  }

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
