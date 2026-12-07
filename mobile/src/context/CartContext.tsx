import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getEvent } from '../data/events';

export type CartLine = { eventId: string; tierId: string; qty: number };

type CartValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  fee: number;
  total: number;
  promo: string | null;
  add: (eventId: string, tierId: string, qty?: number) => void;
  change: (eventId: string, tierId: string, delta: number) => void;
  remove: (eventId: string, tierId: string) => void;
  applyPromo: (code: string) => boolean;
  clear: () => void;
  /** When the seats held for this cart are released (ms since epoch); null when the cart is empty. */
  holdEndsAt: number | null;
  /** True after a hold ran out and the cart was emptied, until dismissed. */
  expired: boolean;
  dismissExpired: () => void;
};

const CartContext = createContext<CartValue | null>(null);

const PROMOS: Record<string, number> = { MUNO10: 0.1 };
const FEE_RATE = 0.05;
export const HOLD_MS = 10 * 60 * 1000;
const round = (n: number) => Math.round(n * 100) / 100;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [promo, setPromo] = useState<string | null>(null);
  const [holdEndsAt, setHoldEndsAt] = useState<number | null>(null);
  const [expired, setExpired] = useState(false);

  // Start the hold with the first ticket; end it when the cart empties.
  useEffect(() => {
    if (lines.length === 0) setHoldEndsAt(null);
    else setHoldEndsAt((h) => h ?? Date.now() + HOLD_MS);
  }, [lines.length]);

  // Release the seats when the hold runs out. (The real hold lives on the server; this mirrors it.)
  useEffect(() => {
    if (holdEndsAt === null) return;
    const id = setTimeout(() => {
      setLines([]);
      setPromo(null);
      setExpired(true);
    }, Math.max(0, holdEndsAt - Date.now()));
    return () => clearTimeout(id);
  }, [holdEndsAt]);

  const dismissExpired = useCallback(() => setExpired(false), []);

  const add = useCallback((eventId: string, tierId: string, qty = 1) => {
    setExpired(false);
    setLines((prev) => {
      const hit = prev.find((l) => l.eventId === eventId && l.tierId === tierId);
      if (hit) return prev.map((l) => (l === hit ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { eventId, tierId, qty }];
    });
  }, []);

  const change = useCallback((eventId: string, tierId: string, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.eventId === eventId && l.tierId === tierId ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    );
  }, []);

  const remove = useCallback((eventId: string, tierId: string) => {
    setLines((prev) => prev.filter((l) => !(l.eventId === eventId && l.tierId === tierId)));
  }, []);

  const applyPromo = useCallback((code: string) => {
    const key = code.trim().toUpperCase();
    if (PROMOS[key] === undefined) return false;
    setPromo(key);
    return true;
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setPromo(null);
  }, []);

  const value = useMemo<CartValue>(() => {
    const subtotal = lines.reduce((sum, l) => {
      const tier = getEvent(l.eventId)?.tiers.find((t) => t.id === l.tierId);
      return sum + (tier?.price ?? 0) * l.qty;
    }, 0);
    const discount = round(promo ? subtotal * PROMOS[promo] : 0);
    const fee = round((subtotal - discount) * FEE_RATE);
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal,
      discount,
      fee,
      total: round(subtotal - discount + fee),
      promo,
      add,
      change,
      remove,
      applyPromo,
      clear,
      holdEndsAt,
      expired,
      dismissExpired,
    };
  }, [lines, promo, add, change, remove, applyPromo, clear, holdEndsAt, expired, dismissExpired]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
