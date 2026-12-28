import type { Metadata } from "next";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageTitle, Pager, Table, Tabs } from "@/components/admin/list";
import { RestockForm } from "@/components/admin/restock-form";
import { StatusBadge } from "@/components/admin/status";
import { branchNames, PAGE_SIZE, readParams, requireStaff, type SearchParams } from "@/lib/admin";
import { branchScope } from "@/lib/auth";
import { BRANCH_ORDER_STATUSES } from "@/lib/constants";
import { formatDate, num, units } from "@/lib/format";
import { BranchOrder, Product } from "@/models";

export const metadata: Metadata = { title: "Restock" };
const path = "/admin/restock";

export default async function RestockPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requireStaff();
  const { oneOf, page, skip } = await readParams(searchParams);
  const superAdmin = actor.role === "SUPER_ADMIN";
  const status = oneOf("status", BRANCH_ORDER_STATUSES);
  const filter = { ...(status && { status }), ...branchScope(actor) };
  const [requests, total, names, products, ...counts] = await Promise.all([
    BranchOrder.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
    BranchOrder.countDocuments(filter),
    branchNames(),
    superAdmin ? [] : Product.find(branchScope(actor)).sort({ title: 1 }).select("title stock").lean(),
    ...BRANCH_ORDER_STATUSES.map((s) => BranchOrder.countDocuments({ status: s, ...branchScope(actor) })),
  ]);
  const params = { status };
  return (
    <>
      <PageTitle title={superAdmin ? "Restock requests" : "Restock"} />
      {!superAdmin && <RestockForm products={products.map((p) => ({ value: String(p._id), label: `${p.title} (${num(p.stock)} left)` }))} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!superAdmin && <h2 className="text-card-title-h3">Your requests</h2>}
        <Tabs label="Status" path={path} name="status" params={params} options={[{ value: "", label: "All", count: counts.reduce((a, b) => a + b, 0) }, ...BRANCH_ORDER_STATUSES.map((s, i) => ({ value: s as string, label: s[0] + s.slice(1).toLowerCase(), count: counts[i] }))]} />
      </div>
      <Table
        caption="Restock requests"
        columns={[{ label: "Request" }, { label: "Date" }, ...(superAdmin ? [{ label: "Branch" }] : []), { label: "Products" }, { label: "Units", numeric: true }, { label: "Status" }, ...(superAdmin ? [{ label: "Actions", quiet: true }] : [])]}
        rows={requests.map((r) => {
          const sum = r.items.reduce((n, i) => n + i.quantity, 0);
          const branch = names.get(String(r.branchId)) ?? "Removed branch";
          const url = `/api/admin/branch-orders/${r._id}`;
          return {
            key: String(r._id),
            cells: [
              <b key="r" className="font-semibold whitespace-nowrap">{r.reference}</b>,
              <span key="d" className="whitespace-nowrap">{formatDate(r.createdAt)}</span>,
              ...(superAdmin ? [branch] : []),
              <span key="p" className="flex min-w-[220px] flex-col">{r.items.map((i) => <span key={String(i.productId)}>{num(i.quantity)} × {i.title}</span>)}{r.note && <span className="text-small text-text-secondary">{r.note}</span>}</span>,
              num(sum),
              <StatusBadge key="s" status={r.status} />,
              ...(superAdmin ? [
                <span key="a" className="flex justify-end">
                  {r.status === "PENDING" && <FormDialog variant="primary" label="Approve" title={`Approve ${r.reference}?`} url={url} body={{ status: "APPROVED" }} done={`${r.reference} is approved.`}>{branch} asks for {units(sum)}. Stock changes only when you mark the request as fulfilled.</FormDialog>}
                  {r.status === "APPROVED" && <FormDialog label="Mark as fulfilled" title={`Mark ${r.reference} as fulfilled?`} url={url} body={{ status: "FULFILLED" }} done={`${units(sum)} added to ${branch}.`}>This adds {units(sum)} to the stock of {branch}. It cannot be undone.</FormDialog>}
                </span>,
              ] : []),
            ],
          };
        })}
        empty={{ title: "No requests here", text: superAdmin ? "Restock requests from the branches appear here." : "Requests you send appear here." }}
      />
      <Pager path={path} params={params} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
