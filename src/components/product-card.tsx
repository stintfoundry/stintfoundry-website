import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/lib/commerce";
import { useFormatPrice } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({
  product,
  eager = false,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  imageClassName,
  infoClassName = "mt-2",
}: {
  product: Product;
  eager?: boolean;
  sizes?: string;
  imageClassName?: string;
  /** Spacing around the name and price; the grid pads it so the whole cell is clickable. */
  infoClassName?: string;
}) {
  const t = useTranslations("Product");
  const formatPrice = useFormatPrice();
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  const hasRange = minVariantPrice.amount !== maxVariantPrice.amount;

  return (
    <Link
      href={{ pathname: "/products/[handle]", params: { handle: product.handle } }}
      className="group block"
    >
      <ProductImage
        image={product.featuredImage}
        hoverImage={product.images[1]}
        alt={product.title}
        sizes={sizes}
        eager={eager}
        className={imageClassName}
      />
      <div className={`space-y-1 ${infoClassName}`}>
        <h3 className="font-semibold">{product.title}</h3>
        <p className="text-meta tabular-nums">
          {hasRange
            ? t("from", { price: formatPrice(minVariantPrice) })
            : formatPrice(minVariantPrice)}
        </p>
      </div>
    </Link>
  );
}

/**
 * Grid after Nude Project: two columns on phones, four on desktop, a hairline
 * between photos and no dead space, since each card's padding is inside its link.
 */
export function ProductGrid({ products, eager = false }: { products: Product[]; eager?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-x-px lg:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            eager={eager && i < 4}
            infoClassName="pt-2.5 pr-2 pb-8 lg:pb-10"
          />
        </li>
      ))}
    </ul>
  );
}
