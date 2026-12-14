"use client";

import { useTranslations } from "next-intl";
import { track } from "@/lib/analytics";
import { useCart } from "./cart-context";

/** "Cart" in the menu, with the item count once there is something in it. */
export function CartButton({ className = "" }: { className?: string }) {
  const t = useTranslations("Cart");
  const { count, open } = useCart();

  return (
    <button
      type="button"
      onClick={() => {
        track("cart_opened", { items: count });
        open();
      }}
      aria-haspopup="dialog"
      className={`cursor-pointer whitespace-nowrap nav-link ${className}`}
    >
      {t("title")}
      {count > 0 && <span> ({count})</span>}
    </button>
  );
}
