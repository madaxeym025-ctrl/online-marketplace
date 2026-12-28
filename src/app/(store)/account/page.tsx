import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PasswordForm, SignOutButton } from "@/components/account-actions";
import { Badge, ButtonLink, cx, Empty, Loading, panel, wrap } from "@/components/ui";
import { getActor } from "@/lib/auth";
import { formatDate, formatDateTime, money, num } from "@/lib/format";
import { payBy } from "@/lib/pricing";
import { Order } from "@/models";

export const metadata: Metadata = { title: "Your account" };

const PAYMENT = {
  PENDING: ["warning", "Pending"],
  PAID: ["success", "Paid"],
  FAILED: ["danger", "Payment failed"],
  REFUNDED: ["neutral", "Refunded"],
} as const;
const DELIVERY = { PENDING: "Not shipped", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled" } as const;

async function Orders({ customerId }: { customerId: NonNullable<Awaited<ReturnType<typeof getActor>>>["id"] }) {
  const orders = await Order.find({ customerId })
    .select("reference createdAt totalCents items.title items.quantity items.branchId payment.status payment.method payment.expiredAt branches.branchId branches.fulfilmentStatus")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  if (!orders.length) return <div className={panel}><Empty title="No orders yet" action={<ButtonLink href="/products">Browse products</ButtonLink>}>Orders you place while signed in appear here.</Empty></div>;
  return (
    <ul className="flex flex-col gap-3">
      {orders.map((order) => {
        const status = order.payment?.status ?? "PENDING";
        const [tone, label] = order.payment?.expiredAt ? (["neutral", "Not paid in time"] as const) : PAYMENT[status];
        const due = status === "PENDING" && order.payment ? payBy(order.createdAt, order.payment.method) : null;
        return (
          <li key={String(order._id)} className={cx(panel, "flex flex-col gap-3 p-4")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="font-semibold">{order.reference}</b><span className="text-text-secondary">{formatDate(order.createdAt)}</span><Badge tone={tone} dot={tone !== "neutral"}>{label}</Badge></div>
              <b className="text-price tabular-nums">{money(order.totalCents)}</b>
            </div>
            {due && <p className="text-text-secondary">Pay by {formatDateTime(due)}, or the order ends.</p>}
            <ul className="border-t border-border pt-3">
              {order.items.map((item, i) => {
                const part = order.branches.find((b) => b.branchId.equals(item.branchId));
                return <li key={i} className="flex justify-between gap-4 py-0.5"><span>{num(item.quantity)} × {item.title}</span>{status === "PAID" && part && <span className="text-text-secondary">{DELIVERY[part.fulfilmentStatus]}</span>}</li>;
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

async function Account() {
  const actor = await getActor();
  if (!actor) redirect("/login");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-section-h2">Your account</h1><p className="text-text-secondary">{actor.name}, {actor.email}</p></div>
        <SignOutButton />
      </div>
      <div className="grid items-start gap-6 min-[900px]:grid-cols-[minmax(0,1fr)_360px]">
        <section className="flex min-w-0 flex-col gap-4">
          {actor.role === "CUSTOMER" ? <><h2 className="text-card-title-h3">Orders</h2><Orders customerId={actor.id} /></> : <div className={cx(panel, "flex flex-col items-start gap-3 p-6")}><p>You are signed in as {actor.role === "SUPER_ADMIN" ? "Super Admin" : "Sub-Admin"}.</p><ButtonLink href="/admin">Open dashboard</ButtonLink></div>}
        </section>
        <PasswordForm />
      </div>
    </>
  );
}

export default function AccountPage() {
  return <div className={cx(wrap, "flex flex-col gap-6 py-6 pb-12")}><Suspense fallback={<Loading />}><Account /></Suspense></div>;
}
