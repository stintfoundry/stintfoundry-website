"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Money } from "@/lib/commerce";
import { isCheckoutOpen } from "@/lib/commerce/checkout";

export type CartLine = {
  variantId: string;
  handle: string;
  title: string;
  /** Variant name ("50 cm"), empty for single-variant products. */
  variantTitle: string;
  price: Money;
  image: string | null;
  quantity: number;
};

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: Money | null;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (line: Omit<CartLine, "quantity">) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  /** Remember the Shopify cart the buyer was sent to, to empty ours once it's paid. */
  rememberCheckout: (cartId: string) => void;
};

const CartContext = createContext<Cart | null>(null);
const STORAGE_KEY = "sf-cart";
const CHECKOUT_KEY = "sf-checkout";

/**
 * Client-side cart, kept in localStorage between visits. Checkout creates a
 * Shopify cart from these lines (lib/commerce/checkout.ts). On the next visit,
 * if that Shopify cart is gone (order placed), this cart is emptied.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring client-only state once
      if (saved) setLines(JSON.parse(saved) as CartLine[]);
    } catch {}
    setRestored(true);

    let checkoutId: string | null = null;
    try {
      checkoutId = localStorage.getItem(CHECKOUT_KEY);
    } catch {}
    if (checkoutId) {
      void isCheckoutOpen(checkoutId).then((open) => {
        if (open) return;
        setLines([]);
        try {
          localStorage.removeItem(CHECKOUT_KEY);
        } catch {}
      });
    }
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, restored]);

  const add = useCallback((line: Omit<CartLine, "quantity">) => {
    setLines((current) => {
      const existing = current.find((l) => l.variantId === line.variantId);
      if (existing) {
        return current.map((l) =>
          l.variantId === line.variantId ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      return [...current, { ...line, quantity: 1 }];
    });
    setIsOpen(true);
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((l) => l.variantId !== variantId)
        : current.map((l) => (l.variantId === variantId ? { ...l, quantity } : l)),
    );
  }, []);

  const rememberCheckout = useCallback((cartId: string) => {
    try {
      localStorage.setItem(CHECKOUT_KEY, cartId);
    } catch {}
  }, []);

  const value = useMemo<Cart>(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotal = lines.length
      ? {
          amount: lines.reduce((sum, l) => sum + Number(l.price.amount) * l.quantity, 0).toFixed(2),
          currencyCode: lines[0].price.currencyCode,
        }
      : null;
    return {
      lines,
      count,
      subtotal,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      setQuantity,
      rememberCheckout,
    };
  }, [lines, isOpen, add, setQuantity, rememberCheckout]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}
