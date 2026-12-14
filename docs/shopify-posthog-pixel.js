/*
 * Shopify custom pixel: sends the checkout steps on Shopify's payment page to
 * PostHog, so the funnel continues past "Checkout" (src/lib/analytics.ts).
 *
 * Shopify admin > Settings > Customer events > Add custom pixel, name it
 * "PostHog", paste this whole file, and set TOKEN below to the PostHog project
 * token (the same phc_... as NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN). Under
 * "Customer privacy": Permission "Required", category "Analytics"; data sale
 * "Data collected does not qualify as data sale". Save, then Connect.
 *
 * Only buyers who accepted analytics on stintfoundry.com carry a PostHog id
 * (cart attributes _ph_distinct_id and _ph_session_id, set at checkout); for
 * everyone else this sends nothing. No names, emails or addresses are sent.
 */
const TOKEN = "phc_PASTE_PROJECT_TOKEN_HERE";
const HOST = "https://eu.i.posthog.com";

function attribute(checkout, key) {
  return (checkout?.attributes ?? []).find((a) => a.key === key)?.value;
}

function send(event, checkout, extra = {}) {
  const distinctId = attribute(checkout, "_ph_distinct_id");
  if (!distinctId) return;
  fetch(`${HOST}/i/v0/e/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({
      api_key: TOKEN,
      event,
      distinct_id: distinctId,
      properties: {
        $session_id: attribute(checkout, "_ph_session_id"),
        $process_person_profile: false,
        value: Number(checkout?.totalPrice?.amount ?? 0),
        currency: checkout?.currencyCode,
        items: (checkout?.lineItems ?? []).reduce((n, l) => n + (l.quantity ?? 0), 0),
        country: checkout?.shippingAddress?.countryCode,
        ...extra,
      },
    }),
  }).catch(() => {});
}

analytics.subscribe("checkout_started", (e) => send("checkout_started", e.data.checkout));
analytics.subscribe("checkout_contact_info_submitted", (e) =>
  send("checkout_contact_submitted", e.data.checkout),
);
analytics.subscribe("checkout_shipping_info_submitted", (e) =>
  send("checkout_shipping_submitted", e.data.checkout),
);
analytics.subscribe("payment_info_submitted", (e) =>
  send("checkout_payment_submitted", e.data.checkout),
);
analytics.subscribe("checkout_completed", (e) =>
  send("order_completed", e.data.checkout, { order_id: e.data.checkout?.order?.id }),
);
