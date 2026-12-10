/**
 * Waitlist mode: while NEXT_PUBLIC_SITE_LOCKED is "true", visitors only see the
 * home page, the notify page (the home's button leads there) and the legal
 * pages; every other URL sends them home, and the menu and cart are hidden.
 *
 * To see the whole site, open any URL with ?preview=<PREVIEW_TOKEN> once: it
 * leaves a cookie for 60 days. ?preview=off removes it. The check runs in
 * src/proxy.ts; the cookie is readable in the browser only so the menu can
 * show itself, the token is what grants access.
 */
// Forgiving on purpose: "true", "TRUE", " true " or "\"true\"" pasted into
// Vercel all count.
export const SITE_LOCKED = ["true", "1", "yes"].includes(
  (process.env.NEXT_PUBLIC_SITE_LOCKED ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .toLowerCase(),
);

export const PREVIEW_COOKIE = "sf-preview";

/** Internal routes visitors can reach while locked. */
export const OPEN_ROUTES = [
  "/",
  "/notify",
  "/legal/notice",
  "/legal/privacy",
  "/legal/cookies",
] as const;
