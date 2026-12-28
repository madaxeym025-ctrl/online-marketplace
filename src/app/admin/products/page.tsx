import type { Metadata } from "next";
import Link from "next/link";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageTitle, Pager, SearchForm, Table, Tabs } from "@/components/admin/list";
import { ButtonLink, Photo, StockBadge } from "@/components/ui";
import { branchNames, contains, PAGE_SIZE, readParams, requireStaff, toId, type SearchParams } from "@/lib/admin";
import { branchScope } from "@/lib/auth";
import { STOCK_MATCH } from "@/lib/catalog";
import { STOCK_STATUSES } from "@/lib/catalog-params";
import { money, num } from "@/lib/format";
import { stockStatus } from "@/lib/pricing";
import { Product } from "@/models";

export const metadata: Metadata = { title: "Products" };
const path = "/admin/products";

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requireStaff();
  const { get, oneOf, page, skip } = await readParams(searchParams);
  const superAdmin = actor.role === "SUPER_ADMIN";
  const q = get("q");
  const stock = oneOf("stock", STOCK_STATUSES);
  const branch = superAdmin ? toId(get("branch")) : null;
  const base = { ...(q && { title: contains(q) }), ...(branch && { branchId: branch }), ...branchScope(actor) };
  const filter = { ...base, ...(stock && STOCK_MATCH[stock]) };
  const [products, total, names, ...counts] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
    Product.countDocuments(filter),
    branchNames(),
    ...STOCK_STATUSES.map((s) => Product.countDocuments({ ...base, ...STOCK_MATCH[s] })),
  ]);
  const params = { stock, q, branch: branch ? String(branch) : undefined };
  return (
    <>
      <PageTitle title={superAdmin ? (branch ? `Products of ${names.get(String(branch)) ?? "a removed branch"}` : "Products") : "My products"}>
        <ButtonLink href="/admin/products/new">Add product</ButtonLink>
      </PageTitle>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Stock" path={path} name="stock" params={params} options={[{ value: "", label: "All", count: counts.reduce((a, b) => a + b, 0) }, ...STOCK_STATUSES.map((s, i) => ({ value: s as string, label: s as string, count: counts[i] }))]} />
        <SearchForm path={path} params={params} label="Search products" />
      </div>
      <Table
        caption="Products"
        columns={[{ label: "Product" }, ...(superAdmin ? [{ label: "Branch" }] : []), { label: "Retail", numeric: true }, { label: "MOQ", numeric: true }, { label: "Wholesale", numeric: true }, { label: "Stock", numeric: true }, { label: "Status" }, { label: "Actions", quiet: true }]}
        rows={products.map((p) => {
          const id = String(p._id);
          const [first, last] = [p.tiers.at(0), p.tiers.at(-1)];
          return {
            key: id,
            cells: [
              <span key="t" className="flex min-w-[200px] items-center gap-3"><Photo src={p.images[0]?.url} width={160} className="size-10 shrink-0 rounded-control bg-canvas" /><Link href={`${path}/${id}`} className="font-semibold hover:underline">{p.title}</Link></span>,
              ...(superAdmin ? [names.get(String(p.branchId)) ?? "Removed branch"] : []),
              money(p.retailPriceCents),
              p.moq ? num(p.moq) : "None",
              !first || !last ? "Not offered" : first === last ? money(first.unitPriceCents) : `${money(last.unitPriceCents)} to ${money(first.unitPriceCents)}`,
              num(p.stock),
              <StockBadge key="s" status={stockStatus(p.stock, p.moq ?? null)} />,
              <span key="a" className="flex justify-end gap-2">
                <ButtonLink href={`${path}/${id}`} size="sm" variant="secondary" aria-label={`Edit ${p.title}`}>Edit</ButtonLink>
                <FormDialog label="Stock" title={`Update stock: ${p.title}`} submit="Update stock" url={`/api/admin/products/${id}`} done="Stock updated." fields={[{ name: "stock", label: "Units in stock", type: "whole", value: String(p.stock), hint: p.moq ? `One wholesale order needs ${num(p.moq)}.` : undefined }]} />
              </span>,
            ],
          };
        })}
        empty={{ title: "No products here", text: q || stock ? "Try another search or filter." : "Add your first product to start selling." }}
      />
      <Pager path={path} params={params} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
