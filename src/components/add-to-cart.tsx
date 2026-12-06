"use client";

import { useTranslations } from "next-intl";
import type { Product } from "@/lib/commerce";
import { useCart } from "./cart/cart-context";

/**
 * Adds the product to the side cart and opens it. Options (lengths) are not
 * shown yet, so it takes the first variant. Until variants are sellable it is a
 * disabled "Coming soon" button.
 */
/** Small solid button in ink, shared by the buy actions (add to cart, checkout). */
export const solidButton =
  "inline-flex h-6 items-center bg-ink px-2 whitespace-nowrap text-canvas transition-transform duration-150 ease-out disabled:cursor-not-allowed";

export function AddToCart({ product }: { product: Product }) {
  const t = useTranslations("Product");
  const { add } = useCart();
  const variant = product.variants[0];
  const sellable = Boolean(variant?.availableForSale);

  if (!variant || !sellable) {
    return (
      <button type="button" disabled className={solidButton}>
        {t("comingSoon")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        add({
          variantId: variant.id,
          handle: product.handle,
          title: product.title,
          variantTitle: product.variants.length > 1 ? variant.title : "",
          price: variant.price,
          image: product.featuredImage?.url ?? null,
        })
      }
      className={`${solidButton} cursor-pointer active:scale-[0.97]`}
    >
      {t("addToCart")}
    </button>
  );
}
