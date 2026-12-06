/**
 * Waitlist mode: while NEXT_PUBLIC_SITE_LOCKED is "true", visitors only see the
 * home page (with the notify form) and the legal pages; every other URL sends
 * them home, and the menu and cart are hidden.
 *
 * To see the whole site, open any URL with ?preview=<PREVIEW_TOKEN> once: it
 * leaves a cookie for 60 days. ?preview=off removes it. The check runs in
 * src/proxy.ts; the cookie is readable in the browser only so the menu can
 * show itself, the token is what grants access.
 */
export const SITE_LOCKED = process.env.NEXT_PUBLIC_SITE_LOCKED === "true";

export const PREVIEW_COOKIE = "sf-preview";

/** Internal routes visitors can reach while locked. */
export const OPEN_ROUTES = ["/", "/legal/notice", "/legal/privacy", "/legal/cookies"] as const;
