"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage as ProductImageType } from "@/lib/commerce";

/**
 * Product photo inside a frame that sets the aspect ratio. Without a photo the
 * frame stays as a subtle gray placeholder marked IMAGE_PENDING. An optional second photo shows on hover.
 * Photos fade in once loaded, so they never pop in after a page transition.
 */
export function ProductImage({
  image,
  hoverImage,
  alt,
  sizes,
  className = "aspect-[4/5]",
  preload = false,
  eager = false,
}: {
  image: ProductImageType | null;
  hoverImage?: ProductImageType | null;
  alt: string;
  sizes: string;
  className?: string;
  /** Only for the LCP image of a page. */
  preload?: boolean;
  /** Above the fold, but not the LCP image. */
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-placeholder ${className}`}>
      {!image && (
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          IMAGE_PENDING
        </span>
      )}
      {image && (
        <Image
          src={image.url}
          alt={image.altText ?? alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={!preload && eager ? "eager" : undefined}
          onLoad={() => setLoaded(true)}
          data-loaded={loaded || undefined}
          className="object-cover opacity-0 transition-opacity duration-500 ease-out data-loaded:opacity-100"
        />
      )}
      {image && hoverImage && (
        <Image
          src={hoverImage.url}
          alt=""
          fill
          sizes={sizes}
          className="object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
        />
      )}
    </div>
  );
}
