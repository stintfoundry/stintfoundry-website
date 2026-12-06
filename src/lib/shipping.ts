/**
 * Countries we ship to: the 27 EU member states. Used by the notify form today
 * and to keep Shopify's shipping zones in step (docs/shopify.md).
 *
 * Spain means the peninsula and the Balearic Islands: the Canary Islands, Ceuta
 * and Melilla are outside the EU VAT area (customs and IGIC), so they are not
 * covered yet. Names are written out (not Intl.DisplayNames) so the server and
 * the browser always render the same text.
 */
export const SHIPPING_COUNTRIES = [
  { code: "DE", es: "Alemania", en: "Germany" },
  { code: "AT", es: "Austria", en: "Austria" },
  { code: "BE", es: "Bélgica", en: "Belgium" },
  { code: "BG", es: "Bulgaria", en: "Bulgaria" },
  { code: "CY", es: "Chipre", en: "Cyprus" },
  { code: "HR", es: "Croacia", en: "Croatia" },
  { code: "DK", es: "Dinamarca", en: "Denmark" },
  { code: "SK", es: "Eslovaquia", en: "Slovakia" },
  { code: "SI", es: "Eslovenia", en: "Slovenia" },
  { code: "ES", es: "España", en: "Spain" },
  { code: "EE", es: "Estonia", en: "Estonia" },
  { code: "FI", es: "Finlandia", en: "Finland" },
  { code: "FR", es: "Francia", en: "France" },
  { code: "GR", es: "Grecia", en: "Greece" },
  { code: "HU", es: "Hungría", en: "Hungary" },
  { code: "IE", es: "Irlanda", en: "Ireland" },
  { code: "IT", es: "Italia", en: "Italy" },
  { code: "LV", es: "Letonia", en: "Latvia" },
  { code: "LT", es: "Lituania", en: "Lithuania" },
  { code: "LU", es: "Luxemburgo", en: "Luxembourg" },
  { code: "MT", es: "Malta", en: "Malta" },
  { code: "NL", es: "Países Bajos", en: "Netherlands" },
  { code: "PL", es: "Polonia", en: "Poland" },
  { code: "PT", es: "Portugal", en: "Portugal" },
  { code: "CZ", es: "República Checa", en: "Czechia" },
  { code: "RO", es: "Rumanía", en: "Romania" },
  { code: "SE", es: "Suecia", en: "Sweden" },
] as const;

export type ShippingCountry = (typeof SHIPPING_COUNTRIES)[number]["code"];

export function isShippingCountry(code: string): code is ShippingCountry {
  return SHIPPING_COUNTRIES.some((c) => c.code === code);
}

/** Countries sorted by their name in the given language. */
export function shippingCountryOptions(locale: string) {
  const lang = locale === "es" ? "es" : "en";
  return SHIPPING_COUNTRIES.map((c) => ({ code: c.code, name: c[lang] })).sort((a, b) =>
    a.name.localeCompare(b.name, lang),
  );
}
