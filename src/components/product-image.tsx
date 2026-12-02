import Image from "next/image";
import type { ProductImage as ProductImageType } from "@/lib/commerce";

/**
 * Product photo inside a frame that sets the aspect ratio. Without a photo the
 * frame stays as a subtle gray placeholder. An optional second photo shows on hover.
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
  return (
    <div className={`relative overflow-hidden bg-placeholder ${className}`}>
      {image && (
        <Image
          src={image.url}
          alt={image.altText ?? alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={!preload && eager ? "eager" : undefined}
          className="object-cover"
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
