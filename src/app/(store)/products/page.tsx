import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActiveFilters, CategoryBar, FilterDrawer, Filters, SortSelect } from "@/components/catalog-filters";
import { ViewSwitch } from "@/components/controls";
import { ProductGrid } from "@/components/product-card";
import { ButtonLink, cx, Empty, Loading, wrap } from "@/components/ui";
import { searchCatalog } from "@/lib/catalog";
import { parseCatalog, type CatalogQuery } from "@/lib/catalog-params";

export const metadata: Metadata = { title: "Products" };

/** Says why nothing is shown, and offers the smallest step that helps. */
function NothingFound({ query }: { query: CatalogQuery }) {
  const { q, category } = query;
  const narrowed = query.moq.length + query.stock.length > 0 || query.deals || query.min !== null || query.max !== null;
  if (category.length && !narrowed) {
    const names = category.join(" or ");
    return q
      ? <Empty title={`No results for “${q}” in ${names}`} action={<ButtonLink href={`/products?q=${encodeURIComponent(q)}`} variant="secondary">Search all categories</ButtonLink>}>It may be in another category.</Empty>
      : <Empty title={`Nothing in ${names} yet`} action={<ButtonLink href="/products" variant="secondary">See all products</ButtonLink>}>Choose another category, or come back later.</Empty>;
  }
  return <Empty title="No products match" action={<ButtonLink href="/products" variant="secondary">Clear all</ButtonLink>}>Clear a filter or search for something else.</Empty>;
}

async function Catalog({ searchParams }: { searchParams: PageProps<"/products">["searchParams"] }) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) for (const v of [value ?? []].flat()) params.append(key, v);
  params.delete("limit");
  const query = parseCatalog(params);
  const { items, total, page, limit, facets } = await searchCatalog(query);
  const pages = Math.max(1, Math.ceil(total / limit));
  const pageHref = (n: number) => {
    const next = new URLSearchParams(params);
    if (n > 1) next.set("page", String(n));
    else next.delete("page");
    return `/products?${next}`;
  };
  const title = query.q ? `Results for “${query.q}”` : query.category.length === 1 ? query.category[0] : "All products";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-section-h2">{title}</h1>
        <span role="status" className="text-text-secondary tabular-nums">{total} {total === 1 ? "product" : "products"}</span>
      </div>
      <CategoryBar facets={facets} />
      <div className="grid items-start gap-6 min-[900px]:grid-cols-[264px_minmax(0,1fr)]">
        <aside className="max-[899px]:hidden"><Filters facets={facets} query={query} /></aside>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <FilterDrawer facets={facets} query={query} total={total} />
            <div className="flex items-center gap-3 font-medium max-[639px]:order-1 max-[639px]:w-full max-[639px]:justify-between"><span>Show prices as</span><ViewSwitch /></div>
            <div className="ml-auto max-[639px]:flex-1"><SortSelect query={query} /></div>
          </div>
          <ActiveFilters query={query} />
          {items.length ? <ProductGrid products={items} /> : <NothingFound query={query} />}
          {pages > 1 && (
            <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-1 pt-2 tabular-nums">
              {page > 1 && <ButtonLink href={pageHref(page - 1)} size="sm" variant="secondary">Previous</ButtonLink>}
              {Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2).map((n) => (
                <Link key={n} href={pageHref(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className="grid h-8 min-w-8 place-items-center rounded-control font-semibold hover:bg-border aria-[current]:bg-text-primary aria-[current]:text-surface pointer-coarse:size-11">{n}</Link>
              ))}
              {page < pages && <ButtonLink href={pageHref(page + 1)} size="sm" variant="secondary">Next</ButtonLink>}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return <div className={cx(wrap, "flex flex-col gap-6 py-6 pb-12")}><Suspense fallback={<Loading />}><Catalog searchParams={searchParams} /></Suspense></div>;
}
