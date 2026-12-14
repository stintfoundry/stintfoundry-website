import type { PostHog } from "posthog-js";
import { CONSENT_EVENT, hasConsent } from "./consent";

/*
 * Usage analytics with PostHog (EU cloud), only for visitors who accept the
 * "analytics" cookies (lib/consent.ts). Until then nothing is loaded and
 * track() does nothing; withdrawing consent opts out and forgets the visitor.
 * Requests go through our own domain (/ingest, rewritten in next.config.ts),
 * so blockers cut fewer of them and the CSP stays 'self'.
 * Pageviews (also on client navigations) and clicks are captured on their
 * own; the funnel steps are sent with track() (names in AnalyticsEvent). The
 * checkout steps on Shopify are sent by a custom pixel there
 * (docs/shopify-posthog-pixel.js), tied to the visitor through the cart
 * attributes set in lib/commerce/checkout.ts.
 */

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

export type AnalyticsEvent =
  | "product_viewed"
  | "add_to_cart"
  | "cart_opened"
  | "cart_item_removed"
  | "checkout_clicked"
  | "checkout_failed"
  | "notify_signup";

let loading: Promise<PostHog> | null = null;

function start() {
  if (!TOKEN) return;
  loading ??= import("posthog-js").then(({ default: posthog }) => {
    posthog.init(TOKEN, {
      api_host: "/ingest",
      ui_host: "https://eu.posthog.com",
      defaults: "2026-08-30",
      // Anonymous visitors only: no person profiles, nobody is identified.
      person_profiles: "identified_only",
      session_recording: { maskAllInputs: true },
      // Unhandled errors to Error Tracking (app/global-error.tsx covers the root).
      capture_exceptions: true,
    });
    return posthog;
  });
  // A visitor who withdrew and accepts again was left opted out.
  void loading.then((posthog) => {
    if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing();
  });
}

function stop() {
  void loading?.then((posthog) => {
    posthog.opt_out_capturing();
    posthog.reset();
  });
}

const sync = () => (hasConsent("analytics") ? start() : stop());

// Started as soon as this module loads in the browser (from <PostHogConsent>
// in the layout), before any page's effects run, so their events aren't lost.
if (typeof window !== "undefined") {
  sync();
  window.addEventListener(CONSENT_EVENT, sync);
}

/** Sends a funnel event, once PostHog has loaded; nothing without consent. */
export function track(event: AnalyticsEvent, properties?: Record<string, unknown>) {
  if (!hasConsent("analytics")) return;
  void loading?.then((posthog) => posthog.capture(event, properties));
}

/** The visitor's PostHog ids, to carry into the Shopify checkout; null without consent. */
export async function analyticsIds() {
  if (!hasConsent("analytics") || !loading) return null;
  const posthog = await loading;
  if (posthog.has_opted_out_capturing()) return null;
  return { distinctId: posthog.get_distinct_id(), sessionId: posthog.get_session_id() };
}
