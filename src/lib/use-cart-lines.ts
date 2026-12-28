"use client";

import { useEffect, useState } from "react";
import { useCart } from "./browser-store";
import type { CatalogProduct } from "./catalog-params";
import { SHIPPING, type ShippingPrices } from "./constants";
import { priceFor, shippingFor } from "./pricing";
import { send } from "./request";

/** The cart joined with today's prices and stock from the server. */
export function useCartLines() {
  const cart = useCart();
  const ids = cart.map((i) => i.productId).filter((id) => /^[0-9a-f]{24}$/i.test(id)).sort().join(",");
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{ products: Map<string, CatalogProduct>; shipping: ShippingPrices; ids: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ids) return;
    let stale = false;
    send<{ items: CatalogProduct[]; shipping: ShippingPrices }>("GET", `/api/products?ids=${ids}`).then((result) => {
      if (stale) return;
      setError(result.ok ? "" : result.error);
      if (result.ok) setLoaded({ ids, shipping: result.data.shipping, products: new Map(result.data.items.map((p) => [p.id, p])) });
    });
    return () => {
      stale = true;
    };
  }, [ids, attempt]);

  // Removing a product needs no reload; adding one does.
  const known = loaded && ids.split(",").every((id) => loaded.ids.includes(id));
  const lines = !known ? [] : cart.flatMap(({ productId, quantity }) => {
    const product = loaded.products.get(productId);
    return product ? [{ product, quantity, short: quantity > product.stock, ...priceFor(product.retailPriceCents, product.tiers, quantity) }] : [];
  });
  const gone = !known ? [] : cart.filter((i) => !loaded.products.has(i.productId)).map((i) => i.productId);
  return {
    lines,
    gone,
    shipping: loaded?.shipping ?? SHIPPING, // There are no lines to price until it has loaded.
    empty: cart.length === 0,
    loading: cart.length > 0 && !!ids && !known && !error,
    error,
    reload: () => setAttempt((n) => n + 1),
  };
}
export type CartLine = ReturnType<typeof useCartLines>["lines"][number];

export function cartTotals(lines: CartLine[], speed: "STANDARD" | "EXPRESS", prices: ShippingPrices) {
  const sum = (pricing: string) => lines.filter((l) => l.pricing === pricing).reduce((t, l) => t + l.totalCents, 0);
  const retail = sum("RETAIL");
  const wholesale = sum("WHOLESALE");
  const parcel = shippingFor(lines.filter((l) => l.pricing === "RETAIL"), speed, prices);
  const freight = shippingFor(lines.filter((l) => l.pricing === "WHOLESALE"), speed, prices);
  const saved = lines.reduce((t, l) => t + (l.product.retailPriceCents - l.unitPriceCents) * l.quantity, 0);
  return { retail, wholesale, parcel, freight, saved, total: retail + wholesale + parcel + freight };
}
