"use server";

import { routing, type Locale } from "@/i18n/routing";
import { flushPostHogLogs, logError, logInfo } from "../posthog-logs";
import { contextVariables, storefront } from "./providers/shopify";

/**
 * Checkout through Shopify. The cart itself lives in the browser
 * (cart-context.tsx); when the buyer presses "Checkout" we create a
 * Storefront API cart with those lines and send them to its checkoutUrl.
 * With analytics consent, the visitor's PostHog ids ride along as hidden cart
 * attributes, so the Shopify pixel (docs/shopify-posthog-pixel.js) can tie the
 * checkout steps to them.
 */

export type CheckoutLine = { variantId: string; quantity: number };
export type CheckoutResult = { url: string; cartId: string } | { error: "unavailable" | "failed" };

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($input: CartInput!, $language: LanguageCode, $country: CountryCode)
  @inContext(language: $language, country: $country) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_QUERY = /* GraphQL */ `
  query Cart($id: ID!) {
    cart(id: $id) {
      id
    }
  }
`;

const isShopify = () => process.env.COMMERCE_PROVIDER === "shopify";

function validLines(lines: unknown): CheckoutLine[] | null {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 50) return null;
  const ok = lines.every(
    (l) =>
      typeof l?.variantId === "string" &&
      l.variantId.startsWith("gid://shopify/ProductVariant/") &&
      Number.isInteger(l.quantity) &&
      l.quantity > 0 &&
      l.quantity <= 20,
  );
  return ok ? (lines as CheckoutLine[]) : null;
}

/** PostHog ids from lib/analytics.ts: random, so only their shape is checked. */
function analyticsAttributes(ids: unknown) {
  const ok = (v: unknown): v is string => typeof v === "string" && /^[\w-]{1,100}$/.test(v);
  if (!ids || typeof ids !== "object") return [];
  const { distinctId, sessionId } = ids as Record<string, unknown>;
  return [
    ...(ok(distinctId) ? [{ key: "_ph_distinct_id", value: distinctId }] : []),
    ...(ok(sessionId) ? [{ key: "_ph_session_id", value: sessionId }] : []),
  ];
}

export async function startCheckout(
  lines: unknown,
  locale: unknown,
  analytics?: unknown,
): Promise<CheckoutResult> {
  if (!isShopify()) return { error: "unavailable" };
  const valid = validLines(lines);
  if (!valid) return { error: "failed" };
  const lang: Locale = routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : routing.defaultLocale;
  const context = contextVariables(lang);

  try {
    const data = await storefront<{
      cartCreate: {
        cart: { id: string; checkoutUrl: string } | null;
        userErrors: { field: string[] | null; message: string }[];
      };
    }>(CART_CREATE, {
      input: {
        lines: valid.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity })),
        buyerIdentity: { countryCode: context.country },
        attributes: analyticsAttributes(analytics),
      },
      ...context,
    });
    const { cart, userErrors } = data.cartCreate;
    if (!cart || userErrors.length > 0) {
      console.error("[checkout] cartCreate errors", userErrors);
      logError("checkout cart creation rejected", {
        locale: lang,
        "user_errors.count": userErrors.length,
      });
      flushPostHogLogs();
      return { error: "failed" };
    }
    logInfo("checkout cart created", { locale: lang, "lines.count": valid.length });
    flushPostHogLogs();
    return { url: cart.checkoutUrl, cartId: cart.id };
  } catch (error) {
    console.error("[checkout]", error);
    logError("checkout cart creation failed", {
      locale: lang,
      "error.type": error instanceof Error ? error.name : "unknown",
    });
    flushPostHogLogs();
    return { error: "failed" };
  }
}

/**
 * Whether a checkout we sent the buyer to is still open. Shopify stops
 * returning a cart once its order is placed, so `false` means "bought":
 * the browser cart can be emptied.
 */
export async function isCheckoutOpen(cartId: unknown): Promise<boolean> {
  if (!isShopify() || typeof cartId !== "string" || !cartId.startsWith("gid://shopify/Cart/")) {
    return true;
  }
  try {
    const data = await storefront<{ cart: { id: string } | null }>(CART_QUERY, { id: cartId });
    return data.cart !== null;
  } catch {
    return true;
  }
}
