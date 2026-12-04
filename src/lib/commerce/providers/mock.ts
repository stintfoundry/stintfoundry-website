import type { Locale } from "@/i18n/routing";
import type {
  CommerceProvider,
  Product,
  ProductImage,
  ProductOption,
  ProductVariant,
} from "../types";

/**
 * Placeholder catalog used until Shopify is connected.
 * Edit freely: handles, prices and options are not final.
 */

type Localized = Record<Locale, string>;

type MockProductSeed = {
  handle: string;
  code: string;
  weightGrams: number | null;
  title: Localized;
  description: Localized;
  price: string;
  images: string[];
  options: { name: Localized; values: Record<Locale, string[]> }[];
  tags: string[];
};

const seeds: MockProductSeed[] = [
  {
    handle: "stint-chain",
    code: "CAST_001",
    weightGrams: null,
    title: { es: "Stint Chain", en: "Stint Chain" },
    description: {
      es: "Cadena barbada. Hecha para no quitártela: entrenando, en el mar, en la ducha y en la calle.",
      en: "Curb chain. Made to stay on: training, at sea, in the shower and on the street.",
    },
    price: "48.00",
    images: ["/images/products/stint-chain-model.jpg", "/images/products/stint-chain-detail.jpg"],
    options: [
      {
        name: { es: "Largo", en: "Length" },
        values: {
          es: ["45 cm", "50 cm", "55 cm", "60 cm"],
          en: ["45 cm", "50 cm", "55 cm", "60 cm"],
        },
      },
    ],
    tags: ["chain"],
  },
  {
    handle: "dark-star",
    code: "CAST_002",
    weightGrams: null,
    title: { es: "Dark Star", en: "Dark Star" },
    description: {
      es: "Colgante de estrella sobre cadena fina de acero inoxidable 316L.",
      en: "Star pendant on a fine 316L stainless steel chain.",
    },
    price: "56.00",
    images: [],
    options: [
      {
        name: { es: "Largo", en: "Length" },
        values: { es: ["45 cm", "50 cm", "55 cm"], en: ["45 cm", "50 cm", "55 cm"] },
      },
    ],
    tags: ["pendant"],
  },
  {
    handle: "burnt-destiny",
    code: "CAST_003",
    weightGrams: null,
    title: { es: "Burnt Destiny", en: "Burnt Destiny" },
    description: {
      es: "Colgante con acabado quemado sobre cadena de acero inoxidable 316L.",
      en: "Pendant with a burnt finish on a 316L stainless steel chain.",
    },
    price: "56.00",
    images: [],
    options: [
      {
        name: { es: "Largo", en: "Length" },
        values: { es: ["45 cm", "50 cm", "55 cm"], en: ["45 cm", "50 cm", "55 cm"] },
      },
    ],
    tags: ["pendant"],
  },
];

function cartesian(options: ProductOption[]): { name: string; value: string }[][] {
  return options.reduce<{ name: string; value: string }[][]>(
    (combos, option) =>
      combos.flatMap((combo) =>
        option.values.map((value) => [...combo, { name: option.name, value }]),
      ),
    [[]],
  );
}

function toProduct(seed: MockProductSeed, locale: Locale): Product {
  const price = { amount: seed.price, currencyCode: "EUR" };
  const title = seed.title[locale];

  const options: ProductOption[] = seed.options.map((option) => ({
    name: option.name[locale],
    values: option.values[locale],
  }));

  const variants: ProductVariant[] = cartesian(options).map((selectedOptions, i) => ({
    id: `mock-variant-${seed.handle}-${i}`,
    title: selectedOptions.map((o) => o.value).join(" / "),
    // Pre-launch: nothing is purchasable yet.
    availableForSale: false,
    selectedOptions,
    price,
  }));

  const images: ProductImage[] = seed.images.map((url) => ({
    url,
    altText: null,
    width: 1456,
    height: 816,
  }));

  return {
    id: `mock-product-${seed.handle}`,
    handle: seed.handle,
    code: seed.code,
    title,
    weightGrams: seed.weightGrams,
    description: seed.description[locale],
    availableForSale: false,
    priceRange: { minVariantPrice: price, maxVariantPrice: price },
    featuredImage: images[0] ?? null,
    images,
    options,
    variants,
    tags: seed.tags,
    seo: { title: null, description: null },
  };
}

export const mockProvider: CommerceProvider = {
  name: "mock",
  async getProducts(locale) {
    return seeds.map((seed) => toProduct(seed, locale));
  },
  async getProduct(handle, locale) {
    const seed = seeds.find((s) => s.handle === handle);
    return seed ? toProduct(seed, locale) : null;
  },
};
