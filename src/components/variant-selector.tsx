"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { ProductOption, ProductVariant } from "@/lib/commerce";

/**
 * Option picker (length, finish…) and the purchase button. The button stays
 * disabled as "Coming soon" until variants are sellable through Shopify.
 */
export function VariantSelector({
  options,
  variants,
}: {
  options: ProductOption[];
  variants: ProductVariant[];
}) {
  const t = useTranslations("Product");
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(options.map((o) => [o.name, o.values[0]])),
  );

  const variant = variants.find((v) =>
    v.selectedOptions.every((o) => selected[o.name] === o.value),
  );
  const sellable = Boolean(variant?.availableForSale);

  return (
    <div className="space-y-5">
      {options
        .filter((option) => option.values.length > 1)
        .map((option) => (
          <fieldset key={option.name}>
            <legend className="mb-2 text-meta">{option.name}</legend>
            <div className="flex flex-wrap gap-1.5">
              {option.values.map((value) => (
                <label key={value} className="cursor-pointer">
                  <input
                    type="radio"
                    name={option.name}
                    value={value}
                    checked={selected[option.name] === value}
                    onChange={() => setSelected((s) => ({ ...s, [option.name]: value }))}
                    className="peer sr-only"
                  />
                  <span className="inline-flex h-9 min-w-11 items-center justify-center border border-line px-3 transition-[border-color,transform] duration-150 ease-out peer-checked:border-ink peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:border-ink active:scale-[0.97]">
                    {value}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

      <button
        type="button"
        disabled={!sellable}
        className="h-12 w-full bg-ink px-6 text-[0.8125rem] font-semibold text-canvas transition-transform duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100"
      >
        {sellable ? t("addToCart") : t("comingSoon")}
      </button>
    </div>
  );
}
