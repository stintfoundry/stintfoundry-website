import type { Money } from "./commerce/types";

/** Orders at or above this amount ship free. Shown on product pages and in the cart. */
export const FREE_SHIPPING_THRESHOLD: Money = { amount: "95.00", currencyCode: "EUR" };

/**
 * Production marker, named like a steel heat (a batch from one melt). Shown as
 * data next to the year and the piece codes; never presented as a drop, a
 * launch or a limited run (docs/brand.md).
 */
export const CURRENT_HEAT = "HEAT_01";

/** Site revision in the footer: bump it with each notable release. */
export const SITE_REVISION = "REV.01 04.12.2026";

/** Shown on the contact page. Placeholder until the real inbox exists. */
export const CONTACT_EMAIL = "hello@stintfoundry.com";

/** Brand Instagram (@stintfoundry): footer link and the Organization JSON-LD. */
export const INSTAGRAM_URL = "https://www.instagram.com/stintfoundry/";
