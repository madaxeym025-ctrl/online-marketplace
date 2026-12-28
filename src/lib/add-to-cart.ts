"use client";

import { cartQuantity, setCartQuantity, toast } from "./browser-store";
import type { CatalogProduct } from "./catalog-params";
import { money, num, units } from "./format";
import { priceFor } from "./pricing";

/** Adds to what is already in the cart, never past the stock. */
export function addToCart(product: CatalogProduct, quantity: number) {
  const had = cartQuantity(product.id);
  const total = had + quantity;
  if (total > product.stock) {
    toast(`Only ${units(product.stock)} in stock${had ? `, and ${num(had)} already in your cart` : ""}.`);
    return false;
  }
  setCartQuantity(product.id, total);
  const price = priceFor(product.retailPriceCents, product.tiers, total);
  toast(`${units(total)} in your cart at ${money(price.unitPriceCents)} each${price.pricing === "WHOLESALE" ? ", wholesale" : ""}.`);
  return true;
}
