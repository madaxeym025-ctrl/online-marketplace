"use client";

import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToCart } from "@/lib/add-to-cart";
import { cartQuantity, setCartQuantity, setPrefs, usePrefs } from "@/lib/browser-store";
import type { CatalogProduct } from "@/lib/catalog-params";
import { money, num, units } from "@/lib/format";
import { nextBreak, priceFor } from "@/lib/pricing";
import { Stepper, ViewSwitch } from "./controls";
import { QuoteDialog } from "./quote-dialog";
import { TierTable } from "./tier-table";
import { Button, cx, Note, panel } from "./ui";

export function BreakNote({ product, quantity, onSet }: { product: CatalogProduct; quantity: number; onSet: (quantity: number) => void }) {
  const next = nextBreak(product, quantity);
  if (!next) return null;
  const now = priceFor(product.retailPriceCents, product.tiers, quantity).totalCents;
  return (
    <Note tone={next.cheaper ? "good" : "neutral"} action={<Button size="sm" variant="secondary" onClick={() => onSet(next.quantity)}>Set to {num(next.quantity)}</Button>}>
      {next.cheaper
        ? `${units(next.quantity)} cost ${money(next.totalCents)}, ${next.totalCents < now ? "less than" : "the same as"} your ${num(quantity)} at ${money(now)}.`
        : `Add ${num(next.quantity - quantity)} more to pay ${money(next.unitPriceCents)} each.`}
    </Note>
  );
}

export function BuyBox({ product: p }: { product: CatalogProduct }) {
  const router = useRouter();
  const { mode, view: preferred } = usePrefs();
  const [quoting, setQuoting] = useState(false);
  const moq = p.moq;
  const wholesale = moq !== null && mode === "wholesale";
  // Until someone picks a quantity, it follows the Retail/Wholesale switch.
  const [picked, setPicked] = useState<{ quantity: number; mode: string } | null>(null);
  const quantity = picked?.mode === mode ? picked.quantity : wholesale ? moq : 1;
  const pick = (q: number, nextMode = mode) => {
    setPicked({ quantity: q, mode: nextMode });
    if (nextMode !== mode) setPrefs({ mode: nextMode });
  };

  const price = priceFor(p.retailPriceCents, p.tiers, quantity);
  const view = moq ? preferred : "unit";
  const belowMoq = wholesale && quantity < moq;
  const stop = p.stock <= 0 ? "Out of stock. Request a quote to order ahead."
    : quantity > p.stock ? `Only ${units(p.stock)} in stock. Order fewer, or request a quote for ${num(quantity)}.`
    : belowMoq ? `The minimum wholesale order is ${units(moq)}.` : null;
  const buyNow = () => {
    if (cartQuantity(p.id) < quantity) setCartQuantity(p.id, quantity);
    router.push("/cart");
  };

  return (
    <>
      {moq !== null && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Price by quantity</h2><ViewSwitch /></div>
          <TierTable retailPriceCents={p.retailPriceCents} tiers={p.tiers} view={view} quantity={quantity} stock={p.stock} onPick={(q) => pick(q, q === 1 ? "retail" : "wholesale")} />
        </>
      )}
      <div className={cx(panel, "flex flex-col gap-4 p-4")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <b className="font-semibold">Quantity</b>
            <Stepper name={p.title} value={quantity} min={wholesale ? moq : 1} max={Math.max(1, p.stock)} step={wholesale ? Math.max(1, Math.round(moq / 10)) : 1} onChange={(q) => pick(q)} />
          </div>
          <div aria-live="polite" className="tabular-nums min-[640px]:text-right">
            {view === "bulk" ? (
              <><b className="text-stat-value">{money(price.totalCents)}</b><span className="block text-text-secondary">{num(quantity)} at {money(price.unitPriceCents)} each</span></>
            ) : (
              <>
                <b className="text-stat-value">{money(price.unitPriceCents)}</b> <span className="text-text-secondary">each</span>
                {price.pricing === "RETAIL" && p.compareAtCents && <s className="ml-2 text-text-secondary"><span className="sr-only">Was </span>{money(p.compareAtCents)}</s>}
                <span className="block text-text-secondary">{money(price.totalCents)} for {num(quantity)}</span>
              </>
            )}
          </div>
        </div>
        {stop ? <Note tone="bad" action={belowMoq && quantity <= p.stock && <Button size="sm" variant="secondary" onClick={() => pick(quantity, "retail")}>Buy {num(quantity)} at retail</Button>}>{stop}</Note>
          : <BreakNote product={p} quantity={quantity} onSet={(q) => pick(q)} />}
        <div className="grid gap-3 min-[640px]:grid-cols-[1.3fr_1fr]">
          <Button size="lg" disabled={!!stop} onClick={() => addToCart(p, quantity)}><ShoppingCart size={16} aria-hidden />Add {quantity > 1 && `${num(quantity)} `}to Cart</Button>
          {wholesale || stop ? <Button size="lg" variant="secondary" onClick={() => setQuoting(true)}>Request Quote</Button> : <Button size="lg" variant="secondary" onClick={buyNow}>Buy Now</Button>}
        </div>
      </div>
      {quoting && <QuoteDialog product={p} quantity={quantity} onClose={() => setQuoting(false)} />}
    </>
  );
}
