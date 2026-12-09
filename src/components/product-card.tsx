import { Link } from "@/i18n/navigation";
import type { Product } from "@/lib/commerce";
import { ProductImage } from "./product-image";

/**
 * Listing card: the photo and a plus under it. The name is for screen readers
 * only, so the photo is decorative (alt="") instead of repeating it.
 */
export function ProductCard({
  product,
  sizes,
  eager = false,
  preload = false,
}: {
  product: Product;
  sizes: string;
  eager?: boolean;
  /** Only for the first card, the largest image on the shop page. */
  preload?: boolean;
}) {
  return (
    <Link
      href={{ pathname: "/products/[handle]", params: { handle: product.handle } }}
      className="group block"
    >
      <ProductImage
        image={product.featuredImage}
        hoverImage={product.images[1]}
        alt=""
        decorative
        sizes={sizes}
        eager={eager}
        preload={preload}
        className="aspect-[3/4]"
      />
      <h2 className="sr-only">{product.title}</h2>
      <svg viewBox="0 0 9 9" aria-hidden="true" className="mx-auto mt-3 size-[9px]">
        <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1" fill="none" />
      </svg>
    </Link>
  );
}
