"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { setCartQuantity } from "@/lib/browser-store";
import { money, num, units } from "@/lib/format";
import { useCartLines } from "@/lib/use-cart-lines";
import { BreakNote } from "./buy-box";
import { Stepper } from "./controls";
import { OrderSummary } from "./order-summary";
import { Badge, Button, ButtonLink, cx, Empty, Loading, Note, panel, Photo } from "./ui";

/** Loading, error and empty states shared by the cart and checkout. */
export function CartProblem({ cart }: { cart: ReturnType<typeof useCartLines> }) {
  if (cart.loading) return <Loading />;
  if (cart.error && !cart.lines.length) return <Empty title="Your cart did not load" action={<Button onClick={cart.reload}>Try again</Button>}>{cart.error}</Empty>;
  return <Empty title="Your cart is empty" action={<ButtonLink href="/products">Browse products</ButtonLink>}>Add single units or a wholesale lot to start.</Empty>;
}

export function CartView() {
  const cart = useCartLines();
  const { lines, gone } = cart;
  if (!lines.length && !gone.length) return <CartProblem cart={cart} />;
  const blocked = gone.length > 0 || lines.some((l) => l.short);
  return (
    <div className="grid items-start gap-6 min-[900px]:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex flex-col gap-3">
        {gone.length > 0 && <Note tone="bad" action={<Button size="sm" variant="secondary" onClick={() => gone.forEach((id) => setCartQuantity(id, 0))}>Remove</Button>}>{gone.length === 1 ? "A product in your cart is" : `${gone.length} products in your cart are`} no longer for sale.</Note>}
        <ul className="flex flex-col gap-3">
          {lines.map(({ product: p, ...l }) => (
            <li key={p.id} className={cx(panel, "grid grid-cols-[72px_minmax(0,1fr)_44px] items-center gap-x-4 gap-y-3 p-3 min-[640px]:p-4 min-[1160px]:grid-cols-[88px_minmax(0,1fr)_148px_120px_44px]")}>
              <Photo src={p.images[0]?.url} width={200} className="aspect-square w-full rounded-control bg-canvas" />
              <div className="flex min-w-0 flex-col items-start gap-1">
                <Link href={`/products/${p.id}`} className="font-semibold hover:underline">{p.title}</Link>
                <span className="text-text-secondary">{p.branchName}</span>
                <Badge tone={l.pricing === "WHOLESALE" ? "success" : "neutral"}>{l.pricing === "WHOLESALE" ? "Wholesale price" : "Retail price"}</Badge>
              </div>
              <button type="button" aria-label={`Remove ${p.title}`} onClick={() => setCartQuantity(p.id, 0)} className="grid size-11 cursor-pointer place-items-center self-start rounded-control text-text-secondary hover:bg-canvas hover:text-text-primary min-[1160px]:order-1 min-[1160px]:self-center"><Trash2 size={16} aria-hidden /></button>
              <div className="col-span-full flex items-center justify-between gap-4 min-[1160px]:contents">
                <Stepper name={p.title} value={l.quantity} max={Math.max(1, p.stock)} step={l.pricing === "WHOLESALE" ? Math.max(1, Math.round((p.moq ?? 1) / 10)) : 1} onChange={(q) => setCartQuantity(p.id, q)} />
                <div className="text-right tabular-nums"><b className="block text-price">{money(l.totalCents)}</b><span className="text-small text-text-secondary">{money(l.unitPriceCents)} each</span></div>
              </div>
              <div className="col-span-full empty:hidden min-[1160px]:order-2">
                {l.short ? <Note tone="bad" action={p.stock > 0 && <Button size="sm" variant="secondary" onClick={() => setCartQuantity(p.id, p.stock)}>Set to {num(p.stock)}</Button>}>{p.stock > 0 ? `Only ${units(p.stock)} in stock.` : "Out of stock. Remove it to continue."}</Note>
                  : <BreakNote product={p} quantity={l.quantity} onSet={(q) => setCartQuantity(p.id, q)} />}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <OrderSummary lines={lines} shipping={cart.shipping}>
        {blocked ? <Button size="lg" disabled>Go to checkout</Button> : <ButtonLink size="lg" href="/checkout">Go to checkout</ButtonLink>}
      </OrderSummary>
    </div>
  );
}
