import { getFormatter } from "next-intl/server";
import type { Money } from "./commerce/types";

/** Server-side money formatter for async server components (same output as useFormatPrice). */
export async function getFormatPrice() {
  const format = await getFormatter();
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
