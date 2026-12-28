import type { Metadata } from "next";
import Link from "next/link";
import type { Types } from "mongoose";
import { FormDialog } from "@/components/admin/form-dialog";
import { hrefWith, PageTitle, Pager, SearchForm, Table } from "@/components/admin/list";
import { StatusBadge } from "@/components/admin/status";
import { contains, PAGE_SIZE, readParams, requireSuperAdmin, type SearchParams } from "@/lib/admin";
import { formatDate, num } from "@/lib/format";
import { Order, User } from "@/models";

export const metadata: Metadata = { title: "Customers" };
const path = "/admin/customers";

export default async function CustomersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireSuperAdmin();
  const { get, page, skip } = await readParams(searchParams);
  const q = get("q");
  const filter = { role: "CUSTOMER" as const, ...(q && { $or: [{ name: contains(q) }, { email: contains(q) }] }) };
  const [customers, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
    User.countDocuments(filter),
  ]);
  const rows = await Order.aggregate<{ _id: Types.ObjectId; n: number }>([
    { $match: { customerId: { $in: customers.map((c) => c._id) } } },
    { $group: { _id: "$customerId", n: { $sum: 1 } } },
  ]);
  const orders = new Map(rows.map((r) => [String(r._id), r.n]));
  return (
    <>
      <PageTitle title="Customers"><SearchForm path={path} params={{ q }} label="Search customers" /></PageTitle>
      <p className="-mt-4 text-text-secondary">People with an account. Guests appear only in Orders.</p>
      <Table
        caption="Customers"
        columns={[{ label: "Name" }, { label: "Email" }, { label: "Joined" }, { label: "Orders", numeric: true }, { label: "Status" }, { label: "Actions", quiet: true }]}
        rows={customers.map((c) => {
          const url = `/api/admin/users/${c._id}`;
          return {
            key: String(c._id),
            cells: [
              <b key="n" className="font-semibold">{c.name}</b>,
              <Link key="e" href={hrefWith("/admin/orders", { q: c.email })} className="text-primary hover:underline">{c.email}</Link>,
              <span key="d" className="whitespace-nowrap">{formatDate(c.createdAt)}</span>,
              num(orders.get(String(c._id)) ?? 0),
              <StatusBadge key="s" status={c.status} />,
              <span key="a" className="flex justify-end gap-2">
                <FormDialog label="New password" title={`New password for ${c.name}`} submit="Set password" url={url} done="Password set." fields={[{ name: "password", label: "New password", type: "password", hint: "At least 10 characters. Tell them by phone, and ask them to change it." }]}>
                  Make sure it is really them first. Call the phone number on one of their orders, not a number they just gave you. They are signed out everywhere.
                </FormDialog>
                {c.status === "ACTIVE"
                  ? <FormDialog label="Suspend" title={`Suspend ${c.name}?`} url={url} body={{ status: "SUSPENDED" }} danger done={`${c.name} is suspended.`}>They are signed out at once and cannot sign in. Their orders stay, and they can still order as a guest.</FormDialog>
                  : <FormDialog variant="primary" label="Activate" title={`Activate ${c.name}?`} url={url} body={{ status: "ACTIVE" }} done={`${c.name} is active.`}>They can sign in again.</FormDialog>}
              </span>,
            ],
          };
        })}
        empty={{ title: "No customers here", text: q ? "Try another name or email." : "People who create an account appear here." }}
      />
      <Pager path={path} params={{ q }} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
