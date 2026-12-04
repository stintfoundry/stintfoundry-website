import type { Locale } from "@/i18n/routing";
import type { CommerceProvider, Product } from "../types";

/**
 * Shopify Storefront API provider.
 *
 * Not tested against a live store yet: enable it with COMMERCE_PROVIDER=shopify
 * once the store exists, then run the queries and adjust the mapping if needed.
 * Docs: https://shopify.dev/docs/api/storefront
 */

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2026-10";
const country = process.env.SHOPIFY_COUNTRY ?? "ES";

const PRODUCT_FRAGMENT = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    description
    availableForSale
    tags
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
      maxVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      url
      altText
      width
      height
    }
    images(first: 10) {
      nodes {
        url
        altText
        width
        height
      }
    }
    options {
      name
      optionValues {
        name
      }
    }
    variants(first: 100) {
      nodes {
        id
        title
        availableForSale
        selectedOptions {
          name
          value
        }
        price {
          amount
          currencyCode
        }
      }
    }
    seo {
      title
      description
    }
  }
`;

const PRODUCTS_QUERY = /* GraphQL */ `
  ${PRODUCT_FRAGMENT}
  query Products($language: LanguageCode, $country: CountryCode)
  @inContext(language: $language, country: $country) {
    products(first: 100, sortKey: CREATED_AT, reverse: true) {
      nodes {
        ...ProductFields
      }
    }
  }
`;

const PRODUCT_QUERY = /* GraphQL */ `
  ${PRODUCT_FRAGMENT}
  query Product($handle: String!, $language: LanguageCode, $country: CountryCode)
  @inContext(language: $language, country: $country) {
    product(handle: $handle) {
      ...ProductFields
    }
  }
`;

type ShopifyProduct = Omit<Product, "images" | "options" | "variants" | "code" | "weightGrams"> & {
  images: { nodes: Product["images"] };
  options: { name: string; optionValues: { name: string }[] }[];
  variants: { nodes: Product["variants"] };
};

async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  if (!domain || !token) {
    throw new Error(
      "Shopify is not configured. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.",
    );
  }

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(
      `Shopify Storefront API error: ${JSON.stringify(json.errors ?? res.statusText)}`,
    );
  }
  return json.data as T;
}

function toProduct(p: ShopifyProduct): Product {
  return {
    ...p,
    // TODO: read both from product metafields once they exist in Shopify.
    code: null,
    weightGrams: null,
    images: p.images.nodes,
    options: p.options.map((o) => ({
      name: o.name,
      values: o.optionValues.map((v) => v.name),
    })),
    variants: p.variants.nodes,
  };
}

function contextVariables(locale: Locale) {
  return { language: locale.toUpperCase(), country };
}

export const shopifyProvider: CommerceProvider = {
  name: "shopify",
  async getProducts(locale) {
    const data = await storefront<{ products: { nodes: ShopifyProduct[] } }>(
      PRODUCTS_QUERY,
      contextVariables(locale),
    );
    return data.products.nodes.map(toProduct);
  },
  async getProduct(handle, locale) {
    const data = await storefront<{ product: ShopifyProduct | null }>(PRODUCT_QUERY, {
      handle,
      ...contextVariables(locale),
    });
    return data.product ? toProduct(data.product) : null;
  },
};
