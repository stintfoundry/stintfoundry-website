import type { MetadataRoute } from "next";
import { routing, staticPathnames } from "@/i18n/routing";
import { getProducts } from "@/lib/commerce";
import { absoluteUrl } from "@/lib/seo";

type Href = Parameters<typeof absoluteUrl>[0];

function entry(href: Href): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(href, routing.defaultLocale),
    alternates: {
      languages: Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(href, l)])),
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts(routing.defaultLocale);

  return [
    // The notify page stays out until launch (it is noindex for now).
    ...staticPathnames.filter((p) => p !== "/notify").map((pathname) => entry(pathname)),
    ...products.map((product) =>
      entry({ pathname: "/products/[handle]", params: { handle: product.handle } }),
    ),
  ];
}
