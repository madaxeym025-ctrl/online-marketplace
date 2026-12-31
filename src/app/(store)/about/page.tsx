import { FileText, Layers, ShoppingCart } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LOGOS } from "@/components/brand";
import { SectionBoundary } from "@/components/section-boundary";
import { TierTable } from "@/components/tier-table";
import { ButtonLink, cx, panel, Photo, wrap } from "@/components/ui";
import { homeCatalog } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "About" };

const HOW = [
  [ShoppingCart, "Retail", "Buy a single unit at the retail price. Parcels take 3 to 5 working days."],
  [Layers, "Wholesale", "Reach a product's minimum order and the wholesale tier applies by itself."],
  [FileText, "Quotes", "Ask for a price on larger orders, custom print or a delivery date."],
] as const;

async function Example() {
  const product = (await homeCatalog()).lots.at(0);
  if (!product) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-section-h2">One product, priced by quantity</h2>
      <div className={cx(panel, "grid items-center gap-8 p-6 min-[900px]:grid-cols-[280px_minmax(0,1fr)]")}>
        <Photo src={product.images[0]?.url} alt={product.images[0]?.alt} className="mx-auto w-[180px] min-[900px]:w-full" />
        <div className="flex min-w-0 flex-col items-start gap-4">
          <h3 className="text-card-title-h3">{product.title}</h3>
          <div className="w-full"><TierTable retailPriceCents={product.retailPriceCents} tiers={product.tiers} /></div>
          <ButtonLink href={`/products/${product.id}`}>View product</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className={cx(wrap, "flex flex-col gap-12 py-8 min-[640px]:gap-16 min-[640px]:py-12")}>
      <section className="grid items-center gap-8 min-[900px]:grid-cols-[1.1fr_1fr] min-[900px]:gap-12">
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-display-h1 text-balance">One store for single buyers and bulk buyers</h1>
          <p className="max-w-[60ch] text-[16px]/[26px] text-text-secondary">{SITE_NAME} lists products from its branches at two kinds of price: retail for one unit, and wholesale tiers for quantity.</p>
          <ButtonLink href="/products" size="lg">Browse products</ButtonLink>
        </div>
        <div className={cx(panel, "p-6")}><Image src={LOGOS[0].src} alt={`${SITE_NAME}: retail and wholesale`} width={LOGOS[0].width} height={LOGOS[0].height} sizes="(min-width: 900px) 560px, 100vw" preload className="mx-auto h-auto w-full max-w-[420px]" /></div>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-section-h2">How buying works</h2>
        <div className="grid gap-4 min-[900px]:grid-cols-3">
          {HOW.map(([Icon, title, text]) => (
            <div key={title} className={cx(panel, "flex gap-4 p-6")}><Icon size={20} className="shrink-0 text-text-secondary" aria-hidden /><div><h3 className="text-card-title-h3">{title}</h3><p className="text-text-secondary">{text}</p></div></div>
          ))}
        </div>
      </section>
      <SectionBoundary fallback={null}><Suspense fallback={null}><Example /></Suspense></SectionBoundary>
    </div>
  );
}
