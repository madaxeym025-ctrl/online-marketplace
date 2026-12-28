import type { Metadata } from "next";
import Link from "next/link";
import type { Types } from "mongoose";
import { PageTitle, Pager, SearchForm, Table, Tabs } from "@/components/admin/list";
import { deliveryStatus, StatusBadge } from "@/components/admin/status";
import { contains, PAGE_SIZE, readParams, requireStaff, shareIs, type SearchParams } from "@/lib/admin";
import { PAYMENT_STATUSES } from "@/lib/constants";
import { formatDate, money, num } from "@/lib/format";
import { branchOrderMatch, findOrdersForBranch, Order } from "@/models";

export const metadata: Metadata = { title: "Orders" };

const path = "/admin/orders";
const orderLink = (id: unknown, reference: string) => <Link key="r" href={`${path}/${id}`} className="font-semibold whitespace-nowrap text-primary hover:underline">{reference}</Link>;
const EMPTY = { title: "No orders here", text: "Orders placed in the store appear here." };
const search = (q: string) => (q ? { $or: ["reference", "contact.name", "contact.email", "contact.phone", "contact.company"].map((f) => ({ [f]: contains(q) })) } : {});

type Query = Awaited<ReturnType<typeof readParams>>;

async function AllOrders({ query: { get, oneOf, page, skip } }: { query: Query }) {
  const q = get("q");
  const status = oneOf("status", PAYMENT_STATUSES);
  const filter = { ...(status && { "payment.status": status }), ...search(q) };
  const [orders, total, ...counts] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).select("reference createdAt contact items.quantity items.pricing totalCents payment.status").lean(),
    Order.countDocuments(filter),
    ...PAYMENT_STATUSES.map((s) => Order.countDocuments({ "payment.status": s, ...search(q) })),
  ]);
  const params = { status, q };
  const sum = counts.reduce((a, b) => a + b, 0);
  return (
    <>
      <PageTitle title="Orders" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Payment" path={path} name="status" params={params} options={[{ value: "", label: "All", count: sum }, ...PAYMENT_STATUSES.map((s, i) => ({ value: s as string, label: s[0] + s.slice(1).toLowerCase(), count: counts[i] }))]} />
        <SearchForm path={path} params={params} label="Search orders and buyers" />
      </div>
      <Table
        caption="Orders"
        columns={[{ label: "Order" }, { label: "Date" }, { label: "Buyer" }, { label: "Type" }, { label: "Units", numeric: true }, { label: "Total", numeric: true }, { label: "Payment" }]}
        rows={orders.map((o) => {
          const kinds = new Set(o.items.map((i) => i.pricing));
          return {
            key: String(o._id),
            cells: [orderLink(o._id, o.reference), <span key="d" className="whitespace-nowrap">{formatDate(o.createdAt)}</span>, o.contact?.company || o.contact?.name, kinds.size > 1 ? "Mixed" : kinds.has("WHOLESALE") ? "Wholesale" : "Retail", num(o.items.reduce((n, i) => n + i.quantity, 0)), money(o.totalCents), <StatusBadge key="s" status={o.payment?.status ?? "PENDING"} />],
          };
        })}
        empty={EMPTY}
      />
      <Pager path={path} params={params} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}

const STEPS = [["PENDING", "To ship"], ["SHIPPED", "Shipped"], ["DELIVERED", "Delivered"]] as const;

async function BranchOrders({ branchId, query: { get, oneOf, page, skip } }: { branchId: Types.ObjectId; query: Query }) {
  const q = get("q");
  const status = oneOf("status", STEPS.map((s) => s[0]));
  const where = { ...(status && shareIs(branchId, status)), ...search(q) };
  const [orders, total, all, ...counts] = await Promise.all([
    findOrdersForBranch(branchId, { where, skip, limit: PAGE_SIZE }),
    Order.countDocuments(branchOrderMatch(branchId, where)),
    Order.countDocuments(branchOrderMatch(branchId, search(q))),
    ...STEPS.map(([s]) => Order.countDocuments(branchOrderMatch(branchId, { ...shareIs(branchId, s), ...search(q) }))),
  ]);
  const params = { status, q };
  return (
    <>
      <PageTitle title="Orders" />
      <p className="-mt-4 text-text-secondary">Only your branch&apos;s part of each order. Ship an order once it is paid.</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Delivery" path={path} name="status" params={params} options={[{ value: "", label: "All", count: all }, ...STEPS.map(([value, label], i) => ({ value: value as string, label: label as string, count: counts[i] }))]} />
        <SearchForm path={path} params={params} label="Search orders and buyers" />
      </div>
      <Table
        caption="Orders"
        columns={[{ label: "Order" }, { label: "Date" }, { label: "Buyer" }, { label: "Your products" }, { label: "Your items", numeric: true }, { label: "Payment" }, { label: "Delivery" }]}
        rows={orders.map((o) => {
          const delivery = deliveryStatus(o.paymentStatus, o.share.fulfilmentStatus);
          return {
            key: String(o._id),
            cells: [orderLink(o._id, o.reference), <span key="d" className="whitespace-nowrap">{formatDate(o.createdAt)}</span>, o.contact.company || o.contact.name, <span key="i" className="flex min-w-[220px] flex-col">{o.items.map((i: { productId: Types.ObjectId; quantity: number; title: string }) => <span key={String(i.productId)}>{num(i.quantity)} × {i.title}</span>)}</span>, money(o.share.subtotalCents), <StatusBadge key="s" status={o.paymentStatus} />, delivery ? <StatusBadge key="f" status={delivery} /> : <span key="f" className="text-text-secondary">None</span>],
          };
        })}
        empty={EMPTY}
      />
      <Pager path={path} params={params} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requireStaff();
  const query = await readParams(searchParams);
  return actor.role === "SUB_ADMIN" ? <BranchOrders branchId={actor.branchId} query={query} /> : <AllOrders query={query} />;
}
