"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/add-to-cart";
import { usePrefs, type Prefs } from "@/lib/browser-store";
import type { CatalogProduct } from "@/lib/catalog-params";
import { money, num, units } from "@/lib/format";
import { stockStatus } from "@/lib/pricing";
import { Segmented, VIEWS } from "./controls";
import { Badge, Button, ButtonLink, Photo, PromoBadge, StarRating, StockBadge } from "./ui";

export function AddButton({ product, quantity = 1 }: { product: CatalogProduct; quantity?: number }) {
  if (product.stock <= 0) return <Button size="sm" disabled>Out of Stock</Button>;
  if (product.stock < quantity) return <Button size="sm" disabled>Not enough stock</Button>;
  const label = quantity > 1 ? `Add ${num(quantity)} to Cart` : "Add to Cart";
  return <Button size="sm" aria-label={`${label}: ${product.title}`} onClick={() => addToCart(product, quantity)}>{label}</Button>;
}

export function ProductCard({ product: p }: { product: CatalogProduct }) {
  const prefs = usePrefs();
  // This card's own choice lasts until the page-wide switch is used again.
  const [own, setOwn] = useState<{ view: Prefs["view"]; over: Prefs["view"] } | null>(null);
  const first = p.tiers.at(0);
  const last = p.tiers.at(-1);
  const view = !first ? "unit" : own?.over === prefs.view ? own.view : prefs.view;
  const wholesale = first && prefs.mode === "wholesale";
  const quantity = first && (wholesale || view === "bulk") ? first.minQty : 1;
  const onSale = p.compareAtCents !== null;
  const href = `/products/${p.id}`;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-rest transition-shadow hover:shadow-raised">
      <div className="relative aspect-square bg-canvas">
        <Photo src={p.images[0]?.url} alt={p.images[0]?.alt} className="absolute inset-0 size-full" />
        {p.badge && <span className="absolute top-2 left-2"><PromoBadge badge={p.badge} /></span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-small text-text-secondary">{p.category}</span>
        <h3 title={p.title} className="line-clamp-2 h-10 font-semibold wrap-anywhere"><Link href={href} className="hover:underline">{p.title}</Link></h3>
        <StarRating value={p.ratingAverage} count={p.reviewCount} />
        {first && <Segmented small full label={`Price shown for ${p.title}`} options={VIEWS} value={view} onChange={(v) => setOwn({ view: v, over: prefs.view })} />}
        <div className="mt-1 tabular-nums">
          {view === "bulk" && first ? (
            <>
              <div className="text-price">{money(first.minQty * first.unitPriceCents)}</div>
              <div className="min-h-4 text-small text-text-secondary">{units(first.minQty)} at {money(first.unitPriceCents)} each</div>
            </>
          ) : wholesale && last ? (
            <>
              <div className="text-price">{money(first.unitPriceCents)} <small className="text-small text-text-secondary">each</small></div>
              <div className="min-h-4 text-small text-text-secondary">Down to {money(last.unitPriceCents)} from {num(last.minQty)} units</div>
            </>
          ) : (
            <>
              <div className="text-price">
                {onSale && <span className="sr-only">Now </span>}{money(p.retailPriceCents)}
                {onSale && <s className="ml-2 text-small text-text-secondary"><span className="sr-only">Was </span>{money(p.compareAtCents!)}</s>}
              </div>
              <div className="min-h-4 text-small text-text-secondary">{first ? `${money(first.unitPriceCents)} each from ${num(first.minQty)} units` : "Sold by the unit"}</div>
            </>
          )}
        </div>
        <div className="mb-2 flex flex-wrap gap-1"><StockBadge status={stockStatus(p.stock, p.moq)} />{first && <Badge>MOQ {num(first.minQty)}</Badge>}</div>
        <div className="mt-auto grid gap-2 min-[640px]:grid-cols-[auto_minmax(0,1fr)]">
          <ButtonLink href={href} size="sm" variant="secondary" aria-label={`View: ${p.title}`} className="max-[639px]:order-1">View</ButtonLink>
          <AddButton product={p} quantity={quantity} />
        </div>
      </div>
    </article>
  );
}
export const ProductGrid = ({ products, four }: { products: CatalogProduct[]; four?: boolean }) => (
  <div className={four ? "grid grid-cols-2 gap-3 min-[640px]:gap-4 min-[900px]:grid-cols-4" : "grid grid-cols-2 gap-3 min-[640px]:grid-cols-[repeat(auto-fill,minmax(212px,1fr))] min-[640px]:gap-4"}>
    {products.map((p) => <ProductCard key={p.id} product={p} />)}
  </div>
);
