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
};

const CartContext = createContext<Cart | null>(null);
const STORAGE_KEY = "sf-cart";

/**
 * Client-side cart, kept in localStorage between visits. When Shopify is
 * connected, `add` and `setQuantity` should also sync a Storefront API cart and
 * checkout should go to its checkoutUrl.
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
    };
  }, [lines, isOpen, add, setQuantity]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}
