import type { Money } from "./commerce/types";

/** Orders at or above this amount ship free. Shown in the announcement bar and on product pages. */
export const FREE_SHIPPING_THRESHOLD: Money = { amount: "95.00", currencyCode: "EUR" };
