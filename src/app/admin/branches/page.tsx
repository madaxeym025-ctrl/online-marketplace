import type { Metadata } from "next";
import Link from "next/link";
import type { Types } from "mongoose";
import { Suspense } from "react";
import { FormDialog, type FieldSpec } from "@/components/admin/form-dialog";
import { PageTitle, Pager, Table } from "@/components/admin/list";
import { StatusBadge } from "@/components/admin/status";
import { Loading } from "@/components/ui";
import { PAGE_SIZE, readParams, requireSuperAdmin, type SearchParams } from "@/lib/admin";
import { formatDate, num } from "@/lib/format";
import { Branch, Product, User } from "@/models";

export const metadata: Metadata = { title: "Branches and staff" };
const path = "/admin/branches";

const branchFields = (b?: { name: string; email: string; phone?: string | null; address?: string | null }): FieldSpec[] => [
  { name: "name", label: "Branch name", value: b?.name },
  { name: "email", label: "Email", type: "email", value: b?.email },
  { name: "phone", label: "Phone", type: "tel", optional: true, value: b?.phone ?? "" },
  { name: "address", label: "Address", optional: true, value: b?.address ?? "" },
];
const count = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;

/**
 * The title shows at once and the rest streams in. Do not cache any of it: who may sign in, and
 * what is suspended, must be read from the database on every request.
 */
export default function BranchesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<><PageTitle title="Branches" /><Loading /></>}>
      <BranchesAndStaff searchParams={searchParams} />
    </Suspense>
  );
}

async function BranchesAndStaff({ searchParams }: { searchParams: SearchParams }) {
  await requireSuperAdmin(); // Before any other read.
  const { page, skip } = await readParams(searchParams);
  const perBranch = (rows: { _id: Types.ObjectId; n: number }[]) => new Map(rows.map((r) => [String(r._id), r.n]));
  const [branches, staff, staffTotal, productRows, staffRows] = await Promise.all([
    Branch.find().sort({ name: 1 }).lean(),
    User.find({ role: "SUB_ADMIN" }).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
    User.countDocuments({ role: "SUB_ADMIN" }),
    Product.aggregate<{ _id: Types.ObjectId; n: number }>([{ $group: { _id: "$branchId", n: { $sum: 1 } } }]),
    User.aggregate<{ _id: Types.ObjectId; n: number }>([{ $match: { role: "SUB_ADMIN" } }, { $group: { _id: "$branchId", n: { $sum: 1 } } }]),
  ]);
  const products = perBranch(productRows);
  const people = perBranch(staffRows);
  const names = new Map(branches.map((b) => [String(b._id), b.name]));
  const options = branches.map((b) => ({ value: String(b._id), label: b.status === "ACTIVE" ? b.name : `${b.name} (not active)` }));
  return (
    <>
      <PageTitle title="Branches">
        <FormDialog variant="primary" label="Add branch" title="Add a branch" method="POST" url="/api/admin/branches" fields={branchFields()} done="Branch added as Pending.">It starts as Pending. Its products reach the store once you activate it.</FormDialog>
      </PageTitle>
      <Table
        caption="Branches"
        columns={[{ label: "Branch" }, { label: "Email" }, { label: "Phone" }, { label: "Products", numeric: true }, { label: "Staff", numeric: true }, { label: "Status" }, { label: "Actions", quiet: true }]}
        rows={branches.map((b) => {
          const id = String(b._id);
          const url = `/api/admin/branches/${id}`;
          const [p, s] = [products.get(id) ?? 0, people.get(id) ?? 0];
          return {
            key: id,
            cells: [
              <b key="n" className="font-semibold">{b.name}</b>, b.email, b.phone ?? "",
              <Link key="p" href={`/admin/products?branch=${id}`} aria-label={`${count(p, "product", "products")} of ${b.name}`} className="text-primary hover:underline">{num(p)}</Link>,
              num(s), <StatusBadge key="s" status={b.status} />,
              <span key="a" className="flex justify-end gap-2">
                {b.status === "ACTIVE" ? (
                  <FormDialog label="Suspend" title={`Suspend ${b.name}?`} url={url} body={{ status: "SUSPENDED" }} danger done={`${b.name} is suspended.`}>Its {count(p, "product leaves", "products leave")} the store and its {count(s, "sub-admin is", "sub-admins are")} locked out at once. Its messages and quotes stay assigned to it. You can reactivate it later.</FormDialog>
                ) : (
                  <FormDialog variant="primary" label={b.status === "PENDING" ? "Activate" : "Reactivate"} title={`${b.status === "PENDING" ? "Activate" : "Reactivate"} ${b.name}?`} url={url} body={{ status: "ACTIVE" }} done={`${b.name} is active.`}>Its {count(p, "product goes", "products go")} on sale and its active staff can sign in.</FormDialog>
                )}
                <FormDialog label="Edit" title={`Edit ${b.name}`} submit="Save branch" url={url} fields={branchFields(b)} done="Branch saved." />
              </span>,
            ],
          };
        })}
        empty={{ title: "No branches yet", text: "Add a branch, then add a sub-admin to run it." }}
      />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-section-h2">Sub-admins</h2>
        {branches.length > 0 && (
          <FormDialog
            variant="primary" label="Add sub-admin" title="Add a sub-admin" method="POST" url="/api/admin/users" done="Sub-admin added."
            fields={[
              { name: "name", label: "Name" },
              { name: "email", label: "Email", type: "email" },
              { name: "phone", label: "Phone", type: "tel", optional: true },
              { name: "branchId", label: "Branch", type: "select", options },
              { name: "password", label: "First password", type: "password", hint: "At least 10 characters. Give it to them yourself, and ask them to change it." },
            ]}
          >
            They manage one branch: its products, orders, restock requests, and the messages you assign to it.
          </FormDialog>
        )}
      </div>
      <Table
        caption="Sub-admins"
        columns={[{ label: "Name" }, { label: "Branch" }, { label: "Email" }, { label: "Added" }, { label: "Status" }, { label: "Actions", quiet: true }]}
        rows={staff.map((u) => {
          const url = `/api/admin/users/${u._id}`;
          return {
            key: String(u._id),
            cells: [
              <b key="n" className="font-semibold">{u.name}</b>, names.get(String(u.branchId)) ?? "Removed branch", u.email,
              <span key="d" className="whitespace-nowrap">{formatDate(u.createdAt)}</span>, <StatusBadge key="s" status={u.status} />,
              <span key="a" className="flex justify-end gap-2">
                {u.status === "ACTIVE"
                  ? <FormDialog label="Suspend" title={`Suspend ${u.name}?`} url={url} body={{ status: "SUSPENDED" }} danger done={`${u.name} is suspended.`}>They are signed out at once. The branch and its products stay in the store.</FormDialog>
                  : <FormDialog variant="primary" label="Activate" title={`Activate ${u.name}?`} url={url} body={{ status: "ACTIVE" }} done={`${u.name} is active.`}>They can sign in again if their branch is active.</FormDialog>}
                <FormDialog label="Edit" title={`Edit ${u.name}`} submit="Save sub-admin" url={url} done="Sub-admin saved." fields={[{ name: "name", label: "Name", value: u.name }, { name: "phone", label: "Phone", type: "tel", optional: true, value: u.phone ?? "" }, { name: "branchId", label: "Branch", type: "select", options, value: String(u.branchId) }]} />
                <FormDialog label="New password" title={`New password for ${u.name}`} submit="Set password" url={url} done="Password set." fields={[{ name: "password", label: "New password", type: "password", hint: "At least 10 characters. Give it to them yourself." }]}>They are signed out everywhere.</FormDialog>
              </span>,
            ],
          };
        })}
        empty={{ title: "No sub-admins yet", text: "Each one runs a single branch." }}
      />
      <Pager path={path} params={{}} page={page} total={staffTotal} size={PAGE_SIZE} />
    </>
  );
}
