import { Banknote, FileText, Layers, Truck } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { categoryHref } from "@/components/footer";
import { AddButton, ProductGrid } from "@/components/product-card";
import { SectionBoundary } from "@/components/section-boundary";
import { ShopButtons } from "@/components/shop-buttons";
import { Badge, ButtonLink, cx, Empty, Loading, panel, Photo, wrap } from "@/components/ui";
import { homeCatalog } from "@/lib/catalog";
import type { CATEGORIES } from "@/lib/constants";
import { money, num, percentBelow } from "@/lib/format";
import { getSettings } from "@/lib/settings";

const CATEGORY_ART: Record<(typeof CATEGORIES)[number], string> = {
  Electronics: "speaker",
  "Home & Office": "chair",
  Kitchen: "jars",
  Bags: "duffel",
  Apparel: "tee",
  Packaging: "cartons",
};
async function FreeDelivery() {
  await connection();
  const { standardCents, freeStandardFromCents: from } = (await getSettings()).shipping;
  return from && standardCents ? `Free parcel delivery from ${money(from)}` : "Free parcel delivery";
}
const TRUST = [
  [Truck, <SectionBoundary key="free" fallback="Free parcel delivery on larger orders"><Suspense fallback="Free parcel delivery on larger orders"><FreeDelivery /></Suspense></SectionBoundary>, "On retail items. Wholesale ships by freight."],
  [Layers, "Prices drop by quantity", "The cart applies the best tier by itself."],
  [Banknote, "Pay by Mobile Money or bank", "EVC Plus, Zaad, Sahal and M-Pesa."],
  [FileText, "Quotes for large orders", "Ask about volume, print and delivery dates."],
] as const;

async function HeroPrices() {
  const { lots } = await homeCatalog();
  const product = lots.at(0);
  if (!product) return null;
  const [tier] = product.tiers;
  const tag = "rounded-control border border-border bg-surface px-4 py-3 shadow-raised tabular-nums";
  return (
    <Link href={`/products/${product.id}`} aria-label={`${product.title}: ${money(product.retailPriceCents)} for one, ${money(tier.unitPriceCents)} each from ${tier.minQty}`} className="relative mx-auto flex w-full max-w-[520px] items-center justify-center">
      <Photo src={product.images[0]?.url} className="aspect-square w-[min(72%,340px)]" />
      <span className={cx(tag, "absolute bottom-[18%] left-0")}><span className="block text-small text-text-secondary">1 unit</span><b className="text-stat-value">{money(product.retailPriceCents)}</b></span>
      <span className={cx(tag, "absolute top-[14%] right-0")}><span className="block text-small text-text-secondary">{num(tier.minQty)} units</span><b className="text-stat-value">{money(tier.unitPriceCents)} each</b></span>
    </Link>
  );
}

async function HomeSections() {
  const { deals, lots, popular, categories } = await homeCatalog();
  if (!popular.length) return <Empty title="No products yet">Products appear here as soon as a branch adds them.</Empty>;
  const heading = "text-section-h2";
  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className={heading}>Shop by Category</h2>
        <div className="grid grid-cols-2 gap-3 min-[640px]:grid-cols-3 min-[640px]:gap-4 min-[1160px]:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.name} href={categoryHref(c.name)} className={cx(panel, "flex flex-col items-center gap-0.5 px-2 py-4 transition-shadow hover:shadow-raised")}>
              <Photo src={`/samples/${CATEGORY_ART[c.name]}.svg`} className="size-24 min-[640px]:size-28" />
              <b className="font-semibold">{c.name}</b>
              <span className="text-small text-text-secondary tabular-nums">{c.count} {c.count === 1 ? "product" : "products"}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className={cx("grid gap-8", deals.length > 0 && lots.length > 0 && "min-[900px]:grid-cols-2")}>
        {deals.length > 0 && (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex h-10 items-center justify-between"><h2 className={heading}>Flash Deals</h2><ButtonLink href="/products?deals=1" size="sm" variant="ghost">See all</ButtonLink></div>
            <div className="grid flex-1 grid-cols-2 gap-3 min-[640px]:gap-4">
              {deals.map((p) => (
                <div key={p.id} className={cx(panel, "flex min-w-0 flex-col gap-0.5 p-3 transition-shadow hover:shadow-raised")}>
                  <div className="relative rounded-control bg-canvas">
                    <Photo src={p.images[0]?.url} className="mx-auto h-[104px] min-[640px]:h-[132px]" />
                    <span className="absolute top-2 left-2"><Badge tone="accent">{percentBelow(p.retailPriceCents, p.compareAtCents!)}% off</Badge></span>
                  </div>
                  <Link href={`/products/${p.id}`} className="mt-2 truncate font-medium hover:underline">{p.title}</Link>
                  <span className="tabular-nums"><b className="text-price">{money(p.retailPriceCents)}</b> <s className="text-small text-text-secondary">{money(p.compareAtCents!)}</s></span>
                  <div className="mt-auto grid gap-2 pt-2 min-[640px]:grid-cols-[auto_minmax(0,1fr)]">
                    <ButtonLink href={`/products/${p.id}`} size="sm" variant="secondary" aria-label={`View: ${p.title}`} className="max-[639px]:order-1">View</ButtonLink>
                    <AddButton product={p} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {lots.length > 0 && (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex h-10 items-center justify-between"><h2 className={heading}>Bulk Lots</h2><ButtonLink href="/products?sort=save" size="sm" variant="ghost">See all</ButtonLink></div>
            <ul className={cx(panel, "flex flex-1 flex-col divide-y divide-border")}>
              {lots.map((p) => {
                const [tier] = p.tiers;
                return (
                  <li key={p.id} className="grid flex-1 grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-4 py-3 min-[640px]:grid-cols-[88px_minmax(0,1fr)_auto]">
                    <Photo src={p.images[0]?.url} className="aspect-square w-full" />
                    <div>
                      <Link href={`/products/${p.id}`} className="font-semibold hover:underline">{p.title}</Link>
                      <span className="block text-small text-text-secondary tabular-nums">Lot of {num(tier.minQty)}, {money(tier.unitPriceCents)} each, {percentBelow(tier.unitPriceCents, p.retailPriceCents)}% below retail</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 max-[639px]:col-start-2 min-[640px]:flex-col min-[640px]:items-end">
                      <b className="text-price tabular-nums">{money(tier.minQty * tier.unitPriceCents)}</b>
                      <AddButton product={p} quantity={tier.minQty} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between"><h2 className={heading}>Popular products</h2><ButtonLink href="/products" size="sm" variant="ghost">See all</ButtonLink></div>
        <ProductGrid products={popular} four />
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="border-b border-border bg-surface">
        <div className={cx(wrap, "grid items-center gap-8 py-8 min-[900px]:grid-cols-2 min-[900px]:py-12")}>
          <div className="flex flex-col gap-4">
            <h1 className="text-display-h1 text-balance">Buy one, or buy the whole pallet</h1>
            <p className="max-w-[46ch] text-[16px]/[26px] text-text-secondary">Every product has a retail price for a single unit, and most have lower prices by quantity. One cart handles both.</p>
            <ShopButtons />
          </div>
          <SectionBoundary fallback={null}><Suspense fallback={<Loading className="min-h-[280px]" />}><HeroPrices /></Suspense></SectionBoundary>
        </div>
      </section>
      <div className={cx(wrap, "flex flex-col gap-12 py-8 min-[640px]:gap-16 min-[640px]:py-12")}>
        <SectionBoundary><Suspense fallback={<Loading />}><HomeSections /></Suspense></SectionBoundary>
      </div>
      <section aria-label="Why buy here" className="border-t border-border bg-surface">
        <div className={cx(wrap, "grid gap-6 py-8 min-[640px]:grid-cols-2 min-[1160px]:grid-cols-4")}>
          {TRUST.map(([Icon, title, text]) => (
            <div key={text} className="flex gap-3"><Icon size={24} className="shrink-0 text-text-secondary" aria-hidden /><div><b className="font-semibold">{title}</b><span className="block text-small text-text-secondary">{text}</span></div></div>
          ))}
        </div>
      </section>
    </>
  );
}
