"use client";

import { useSyncExternalStore } from "react";

/** A value kept in localStorage and shared by every component and browser tab. */
function createStore<T>(key: string, empty: T, parse: (raw: unknown) => T) {
  const listeners = new Set<() => void>();
  let raw: string | null = null;
  let value = empty;

  const get = () => {
    let next: string | null = null;
    try {
      next = localStorage.getItem(key);
    } catch {
      return value; // Storage is blocked: keep it for this visit only.
    }
    if (next !== raw) {
      raw = next;
      try {
        value = next ? parse(JSON.parse(next)) : empty;
      } catch {
        value = empty;
      }
    }
    return value;
  };
  const set = (next: T) => {
    value = next;
    try {
      raw = JSON.stringify(next);
      localStorage.setItem(key, raw);
    } catch {}
    listeners.forEach((l) => l());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  };
  return { get, set, use: () => useSyncExternalStore(subscribe, get, () => empty) };
}

/* The cart holds ids and quantities only. Prices always come from the server. */
export interface CartItem {
  productId: string;
  quantity: number;
}
const isItem = (v: unknown): v is CartItem => {
  const item = v as CartItem | null;
  return typeof item?.productId === "string" && Number.isSafeInteger(item.quantity) && item.quantity > 0;
};
const cart = createStore<CartItem[]>("cart", [], (v) => (Array.isArray(v) ? v.filter(isItem).slice(0, 100) : []));
export const useCart = cart.use;
export const cartQuantity = (productId: string) =>
  cart.get().find((i) => i.productId === productId)?.quantity ?? 0;
/** 0 removes the product. */
export function setCartQuantity(productId: string, quantity: number) {
  const items = cart.get();
  if (quantity <= 0) return cart.set(items.filter((i) => i.productId !== productId));
  cart.set(
    items.some((i) => i.productId === productId)
      ? items.map((i) => (i.productId === productId ? { ...i, quantity } : i))
      : [...items, { productId, quantity }],
  );
}
export const clearCart = () => cart.set([]);

/* What is shown first. Neither changes a price: only the quantity does. */
export interface Prefs {
  mode: "retail" | "wholesale";
  view: "unit" | "bulk";
}
const prefs = createStore<Prefs>("prefs", { mode: "retail", view: "unit" }, (v) => {
  const p = v as Partial<Prefs> | null;
  return { mode: p?.mode === "wholesale" ? "wholesale" : "retail", view: p?.view === "bulk" ? "bulk" : "unit" };
});
export const usePrefs = prefs.use;
export const setPrefs = (patch: Partial<Prefs>) => prefs.set({ ...prefs.get(), ...patch });

/* Short messages at the bottom of the screen. */
let message: { text: string; id: number } | null = null;
const toastListeners = new Set<() => void>();
export function toast(text: string) {
  message = { text, id: (message?.id ?? 0) + 1 };
  toastListeners.forEach((l) => l());
}
export const useToast = () =>
  useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => message,
    () => null,
  );
