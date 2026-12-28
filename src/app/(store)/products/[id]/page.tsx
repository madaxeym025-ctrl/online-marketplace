import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BuyBox } from "@/components/buy-box";
import { categoryHref } from "@/components/footer";
import { Gallery } from "@/components/gallery";
import { ProductGrid } from "@/components/product-card";
import { Badge, cx, Loading, panel, StarRating, StockBadge, wrap } from "@/components/ui";
import { getProduct, relatedProducts } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/constants";
import { money, num, units } from "@/lib/format";
import { stockStatus } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";

type Props = PageProps<"/products/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) return { title: "Product not for sale", robots: { index: false } };
  const description = product.description.slice(0, 200) || `${product.title}, ${money(product.retailPriceCents)}.`;
  const photo = product.images.at(0)?.url;
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.id}` },
    // What WhatsApp and Facebook show when someone shares the link.
    openGraph: { siteName: SITE_NAME, title: product.title, description, ...(photo && { images: [photo] }) },
  };
}

async function ProductDetails({ params }: { params: Props["params"] }) {
  const product = await getProduct((await params).id);
  if (!product) notFound();
  const [related, { shipping }] = await Promise.all([relatedProducts(product), getSettings()]);
  const { standardCents: parcel, freeStandardFromCents: freeFrom, freightCents: freight } = shipping;
  return (
    <>
      <nav aria-label="Breadcrumb" className="-mb-3 flex items-center gap-1 text-small text-text-secondary">
        <Link href="/products" className="hover:underline">Products</Link><ChevronRight size={14} aria-hidden />
        <Link href={categoryHref(product.category)} className="hover:underline">{product.category}</Link>
      </nav>
      <div className="grid items-start gap-8 min-[900px]:grid-cols-2">
        <Gallery images={product.images} badge={product.badge} />
        <div className="flex min-w-0 flex-col gap-4">
          <div><span className="text-text-secondary">Sold by {product.branchName}</span><h1 className="mt-1 text-section-h2 text-balance">{product.title}</h1></div>
          <StarRating value={product.ratingAverage} count={product.reviewCount} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 tabular-nums">
            <StockBadge status={stockStatus(product.stock, product.moq)} />
            <span>{product.stock > 0 ? `${units(product.stock)} available` : "None available"}</span>
            {product.moq && <Badge>MOQ {num(product.moq)} for wholesale</Badge>}
          </div>
          <BuyBox key={product.id} product={product} />
        </div>
      </div>
      <section className={cx(panel, "grid gap-8 p-4 min-[640px]:p-6 min-[900px]:grid-cols-[1.4fr_1fr]")}>
        <div className="flex flex-col gap-3">
          <h2 className="text-card-title-h3">Description</h2>
          <p className="max-w-[65ch] text-[16px]/[26px] whitespace-pre-line">{product.description || "No description yet."}</p>
          <h2 className="mt-3 text-card-title-h3">Delivery</h2>
          <p className="max-w-[65ch]">Retail quantities ship as a parcel{parcel && freeFrom ? ` for ${money(parcel)}, or free from ${money(freeFrom)}` : " for free"}. Wholesale quantities ship by freight for {freight ? `a flat ${money(freight)} an order` : "free"}.</p>
        </div>
        {product.specs.length > 0 && (
          <div>
            <h2 className="mb-1 text-card-title-h3">Details</h2>
            <dl>{product.specs.map((s) => <div key={s.label} className="flex justify-between gap-4 border-b border-border py-2"><dt className="text-text-secondary">{s.label}</dt><dd className="text-right font-semibold">{s.value}</dd></div>)}</dl>
          </div>
        )}
      </section>
      {related.length > 0 && <section className="flex flex-col gap-4"><h2 className="text-section-h2">More in {product.category}</h2><ProductGrid products={related} four /></section>}
    </>
  );
}

export default function ProductPage({ params }: Props) {
  return <div className={cx(wrap, "flex flex-col gap-6 py-6 pb-12")}><Suspense fallback={<Loading />}><ProductDetails params={params} /></Suspense></div>;
}
