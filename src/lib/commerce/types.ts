/**
 * Store-agnostic commerce types. Pages and components only use these,
 * so switching the data source (mock → Shopify) never touches the UI.
 * Shapes mirror the Shopify Storefront API to keep the mapping thin.
 */

import type { Locale } from "@/i18n/routing";

export type Money = {
  /** Decimal string, e.g. "49.00" */
  amount: string;
  /** ISO 4217, e.g. "EUR" */
  currencyCode: string;
};

export type ProductImage = {
  url: string;
  altText: string | null;
  width: number;
  height: number;
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type SelectedOption = {
  name: string;
  value: string;
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
};

export type Product = {
  id: string;
  /** URL slug, shared across locales */
  handle: string;
  /** Catalogue code, e.g. "CAST_001" (from Shopify: a product metafield, to map). */
  code: string | null;
  title: string;
  /** One short line shown beside the brand on the product page (Shopify: custom.tagline). */
  tagline: string | null;
  /** Weight in grams; null until measured (shown as TBD). */
  weightGrams: number | null;
  description: string;
  availableForSale: boolean;
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  featuredImage: ProductImage | null;
  images: ProductImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  tags: string[];
  seo: {
    title: string | null;
    description: string | null;
  };
};

export type CommerceProvider = {
  name: string;
  getProducts(locale: Locale): Promise<Product[]>;
  getProduct(handle: string, locale: Locale): Promise<Product | null>;
};
