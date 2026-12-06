import type { Locale } from "@/i18n/routing";
import type { CommerceProvider, Product } from "../types";

/**
 * Shopify Storefront API provider.
 *
 * Enable it with COMMERCE_PROVIDER=shopify. Products must be published to the
 * Headless sales channel to show up here. Checkout lives in ../checkout.ts.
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
    # Optional metafields (Settings → Custom data → Products, with Storefront access).
    code: metafield(namespace: "custom", key: "code") {
      value
    }
    weight: metafield(namespace: "custom", key: "weight_grams") {
      value
    }
    tagline: metafield(namespace: "custom", key: "tagline") {
      value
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

type ShopifyProduct = Omit<
  Product,
  "images" | "options" | "variants" | "code" | "weightGrams" | "tagline"
> & {
  code: { value: string } | null;
  tagline: { value: string } | null;
  weight: { value: string } | null;
  images: { nodes: Product["images"] };
  options: { name: string; optionValues: { name: string }[] }[];
  variants: { nodes: Product["variants"] };
};

export async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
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

/** A product without options has a single "Title: Default Title" option in Shopify. */
function isDefaultOption(o: ShopifyProduct["options"][number]) {
  return o.optionValues.length === 1 && o.optionValues[0].name === "Default Title";
}

function toProduct({ code, weight, tagline, ...p }: ShopifyProduct): Product {
  const grams = Number(weight?.value);
  return {
    ...p,
    code: code?.value || null,
    tagline: tagline?.value || null,
    weightGrams: Number.isFinite(grams) && grams > 0 ? grams : null,
    images: p.images.nodes,
    options: p.options
      .filter((o) => !isDefaultOption(o))
      .map((o) => ({
        name: o.name,
        values: o.optionValues.map((v) => v.name),
      })),
    variants: p.variants.nodes,
  };
}

export function contextVariables(locale: Locale) {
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
