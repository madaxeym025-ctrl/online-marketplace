"use client";

import { setPrefs } from "@/lib/browser-store";
import { ButtonLink } from "./ui";

export function ShopButtons() {
  return (
    <div className="mt-2 flex flex-wrap gap-3">
      <ButtonLink href="/products" size="lg" onClick={() => setPrefs({ mode: "retail" })}>Shop Retail</ButtonLink>
      <ButtonLink href="/products" size="lg" variant="secondary" onClick={() => setPrefs({ mode: "wholesale" })}>Shop Wholesale</ButtonLink>
    </div>
  );
}
