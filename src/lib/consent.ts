/*
 * Cookie consent, kept in localStorage ("sf-consent") for 12 months. Technical
 * storage (language, cart, this choice) never needs consent. Optional
 * categories are listed here; with none, the banner never shows.
 * Anything optional (analytics…) must check hasConsent() before loading and
 * listen for CONSENT_EVENT to react to changes.
 */
/** Categories that can ever be offered; each needs `<name>` and `<name>Text` in Cookies (messages/*.json). */
export type Category = "analytics";
// Analytics: PostHog (lib/analytics.ts). Vercel Web Analytics stores nothing on
// the device and needs no consent. Anything new that stores data (an ad pixel
// such as Meta's) gets its category here, in the type above and in the cookie
// policy.
export const OPTIONAL_CATEGORIES: readonly Category[] = ["analytics"];
export type Consent = Record<Category, boolean> & { date: string; version: number };

const KEY = "sf-consent";
const VERSION = 1;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
export const CONSENT_EVENT = "sf-consent";
export const OPEN_SETTINGS_EVENT = "sf-cookie-settings";

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const consent = JSON.parse(raw) as Consent;
    const expired = Date.now() - new Date(consent.date).getTime() > MAX_AGE_MS;
    return consent.version === VERSION && !expired ? consent : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: Record<Category, boolean>) {
  const consent: Consent = { ...choice, date: new Date().toISOString(), version: VERSION };
  try {
    localStorage.setItem(KEY, JSON.stringify(consent));
  } catch {}
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
}

export function hasConsent(category: Category) {
  return readConsent()?.[category] === true;
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
