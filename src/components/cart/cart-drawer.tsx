"use client";

import { useLocale, useTranslations } from "next-intl";
import posthog from "posthog-js";
import { FadeImage } from "../fade-image";
import { useEffect, useRef, useState, useTransition } from "react";
import { Link } from "@/i18n/navigation";
import { startCheckout } from "@/lib/commerce/checkout";
import { ArrowRight } from "../arrow";
import { useFormatPrice } from "../price";
import { useCart } from "./cart-context";

/**
 * Side cart: a modal <dialog> sliding in from the right (globals.css). Escape,
 * the close button or a click on the veil close it. Checkout only works with
 * Shopify connected (`checkoutEnabled`, from COMMERCE_PROVIDER).
 */
export function CartDrawer({ checkoutEnabled = false }: { checkoutEnabled?: boolean }) {
  const t = useTranslations("Cart");
  const locale = useLocale();
  const formatPrice = useFormatPrice();
  const { lines, count, subtotal, isOpen, close, setQuantity, rememberCheckout } = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function checkout() {
    setFailed(false);
    startTransition(async () => {
      const result = await startCheckout(
        lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        locale,
      );
      if ("url" in result) {
        rememberCheckout(result.cartId);
        posthog.capture("checkout_started", {
          line_count: lines.length,
          item_count: count,
          subtotal: subtotal ? Number(subtotal.amount) : undefined,
          currency: subtotal?.currencyCode,
        });
        window.location.assign(result.url);
      } else {
        posthog.capture("checkout_failed", { reason: result.error, item_count: count });
        setFailed(true);
      }
    });
  }

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onClose={close}
      // A click on the dialog itself (not its content) is a click on the veil.
      onClick={(event) => event.target === ref.current && close()}
      className="cart-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none bg-canvas p-0 text-ink md:w-[max(24rem,33cqw)] md:border-l md:border-line"
    >
      {/* The header and the empty strip at the bottom are one bar tall; their
          hairlines run the full width of the panel and are drawn exactly like
          the frame's (site-frame.tsx, centred on the bar edge), so they line up
          with the site's top and bottom lines. */}
      <div className="flex h-full flex-col">
        <div className="flex h-(--bar) shrink-0 items-center justify-between px-(--m)">
          <h2 id="cart-title">
            {t("title")} ({count})
          </h2>
          <button type="button" onClick={close} className="cursor-pointer nav-link">
            {t("close")}
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-4 px-(--m) pt-(--g)">
            <p>{t("empty")}</p>
            <Link
              href="/shop"
              onClick={close}
              className="inline-flex h-6 items-center bg-ink px-2 whitespace-nowrap text-canvas transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              {t("continue")}
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto">
              {lines.map((line) => (
                <li
                  key={line.variantId}
                  className="grid grid-cols-[4.5rem_1fr] gap-x-4 px-(--m) py-(--g)"
                >
                  <div className="relative aspect-[3/4] bg-placeholder">
                    {line.image && (
                      <FadeImage
                        src={line.image}
                        alt=""
                        fill
                        sizes="4.5rem"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <Link
                      href={{ pathname: "/products/[handle]", params: { handle: line.handle } }}
                      onClick={close}
                      className="self-start nav-link"
                    >
                      {line.title}
                    </Link>
                    {line.variantTitle && <p>{line.variantTitle}</p>}
                    <p>{formatPrice(line.price)}</p>
                    <div className="mt-auto flex items-center gap-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity(line.variantId, line.quantity - 1)}
                          aria-label={t("decrease")}
                          className="cursor-pointer px-1 nav-link"
                        >
                          −
                        </button>
                        <span aria-label={t("quantity")}>{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(line.variantId, line.quantity + 1)}
                          aria-label={t("increase")}
                          className="cursor-pointer px-1 nav-link"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuantity(line.variantId, 0);
                          posthog.capture("cart_item_removed", {
                            product_handle: line.handle,
                            variant_id: line.variantId,
                            quantity: line.quantity,
                          });
                        }}
                        className="ml-auto cursor-pointer nav-link"
                      >
                        {t("remove")}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="shrink-0 space-y-4 border-t border-line px-(--m) py-[calc(1.5*var(--g))]">
              <p className="flex justify-between">
                <span>{t("subtotal")}</span>
                {subtotal && <span>{formatPrice(subtotal)}</span>}
              </p>
              <p>{t("shippingNote")}</p>
              {failed && <p role="alert">{t("checkoutError")}</p>}
            </div>

            {/* Checkout fills the bottom bar, edge to edge. */}
            <button
              type="button"
              onClick={checkout}
              disabled={!checkoutEnabled || pending}
              className="group flex h-(--bar) w-full shrink-0 cursor-pointer items-center justify-between gap-3 bg-ink px-(--m) text-[1rem] font-medium tracking-display whitespace-nowrap text-canvas disabled:cursor-not-allowed"
            >
              {pending ? t("redirecting") : t("checkout")}
              <ArrowRight className="w-[0.875em] transition-transform duration-200 ease-out group-enabled:group-hover:translate-x-[0.15em]" />
            </button>
          </>
        )}
        {lines.length === 0 && <div aria-hidden="true" className="h-(--bar) shrink-0" />}
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-(--bar) h-px -translate-y-1/2 bg-line"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-(--bar) h-px translate-y-1/2 bg-line"
      />
    </dialog>
  );
}
