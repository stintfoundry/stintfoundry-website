import { useFormatter } from "next-intl";
import type { Money } from "@/lib/commerce";

/** Formats money for the current locale. `whole` drops ",00" (for thresholds like "95 €"). */
export function useFormatPrice() {
  const format = useFormatter();
  return (money: Money, { whole = false }: { whole?: boolean } = {}) => {
    const value = Number(money.amount);
    const digits = whole && Number.isInteger(value) ? 0 : 2;
    return format.number(value, {
      style: "currency",
      currency: money.currencyCode,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  };
}

export function Price({ money, className }: { money: Money; className?: string }) {
  const formatPrice = useFormatPrice();
  return <span className={`tabular-nums ${className ?? ""}`}>{formatPrice(money)}</span>;
}
