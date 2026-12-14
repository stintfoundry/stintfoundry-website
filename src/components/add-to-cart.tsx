"use client";

import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import type { Product } from "@/lib/commerce";
import { ArrowRight } from "./arrow";
import { useCart } from "./cart/cart-context";

/** Solid block in ink, label left and arrow right: add to cart, notify me. */
export const solidBlock =
  "group flex h-9 w-full items-center justify-between gap-3 bg-ink px-3 text-[1rem] font-medium tracking-display whitespace-nowrap text-canvas transition-transform duration-150 ease-out";

/** The add-to-cart block, two columns wide. */
const buyBlock = `${solidBlock} disabled:cursor-not-allowed md:w-[calc(2*var(--col)+var(--g))]`;

/**
 * Adds the product to the side cart and opens it. Options (lengths) are not
 * shown yet, so it takes the first variant. Until variants are sellable it is a
 * disabled "Coming soon" button.
 */
export function AddToCart({ product }: { product: Product }) {
  const t = useTranslations("Product");
  const { add } = useCart();
  const variant = product.variants[0];
  const sellable = Boolean(variant?.availableForSale);

  if (!variant || !sellable) {
    return (
      <button type="button" disabled className={buyBlock}>
        {t("comingSoon")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        add({
          variantId: variant.id,
          handle: product.handle,
          title: product.title,
          variantTitle: product.variants.length > 1 ? variant.title : "",
          price: variant.price,
          image: product.featuredImage?.url ?? null,
        });
        posthog.capture("product_added_to_cart", {
          product_handle: product.handle,
          product_title: product.title,
          variant_id: variant.id,
          price: Number(variant.price.amount),
          currency: variant.price.currencyCode,
        });
      }}
      className={`${buyBlock} cursor-pointer active:scale-[0.97]`}
    >
      {t("addToCart")}
      <ArrowRight className="w-[0.875em] transition-transform duration-200 ease-out group-hover:translate-x-[0.15em]" />
    </button>
  );
}
