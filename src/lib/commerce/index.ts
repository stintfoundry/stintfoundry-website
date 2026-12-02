import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n/routing";
import { mockProvider } from "./providers/mock";
import { shopifyProvider } from "./providers/shopify";
import type { CommerceProvider } from "./types";

export type * from "./types";

/**
 * Single entry point for store data. Pages call these functions and never
 * a provider directly. Choose the source with COMMERCE_PROVIDER (mock | shopify).
 */
function provider(): CommerceProvider {
  return process.env.COMMERCE_PROVIDER === "shopify" ? shopifyProvider : mockProvider;
}

/** Cache tag to revalidate from a Shopify webhook later (revalidateTag("products")). */
export const PRODUCTS_TAG = "products";

export async function getProducts(locale: Locale) {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("hours");
  return provider().getProducts(locale);
}

export async function getProduct(handle: string, locale: Locale) {
  "use cache";
  cacheTag(PRODUCTS_TAG, `product:${handle}`);
  cacheLife("hours");
  return provider().getProduct(handle, locale);
}
