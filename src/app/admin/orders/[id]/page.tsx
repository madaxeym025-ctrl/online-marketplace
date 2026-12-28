import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageTitle, Table } from "@/components/admin/list";
import { deliveryStatus, StatusBadge } from "@/components/admin/status";
import { cx, Note, panel } from "@/components/ui";
import { branchNames, requireStaff, toId } from "@/lib/admin";
import { MOBILE_MONEY_PROVIDERS } from "@/lib/constants";
import { formatDate, formatDateTime, money, num } from "@/lib/format";
import { payBy } from "@/lib/pricing";
import { findOrdersForBranch, Order } from "@/models";

export const metadata: Metadata = { title: "Order" };

interface Item {
  productId: unknown;
  title: string;
  quantity: number;
  unitPriceCents: number;
  pricing: string;
  lineTotalCents: number;
}
const Items = ({ items }: { items: Item[] }) => (
  <Table
    caption="Items"
    columns={[{ label: "Product" }, { label: "Price" }, { label: "Units", numeric: true }, { label: "Each", numeric: true }, { label: "Total", numeric: true }]}
    rows={items.map((i) => ({ key: String(i.productId), cells: [<span key="t" className="block min-w-[160px]">{i.title}</span>, i.pricing === "WHOLESALE" ? "Wholesale" : "Retail", num(i.quantity), money(i.unitPriceCents), money(i.lineTotalCents)] }))}
    empty={{ title: "No items", text: "" }}
  />
);

const Panel = ({ title, children }: { title: string; children: ReactNode }) => <section className={cx(panel, "flex flex-col gap-3 p-4")}><h2 className="text-card-title-h3">{title}</h2>{children}</section>;
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="flex flex-col gap-1.5 tabular-nums">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-text-secondary">{k}</dt><dd className="text-right wrap-anywhere">{v}</dd></div>)}</dl>
);

interface Buyer {
  contact?: { name: string; email: string; phone: string; company?: string | null; purchaseOrder?: string | null } | null;
  shippingAddress?: { street: string; city: string; country: string } | null;
}
const BuyerPanel = ({ contact, shippingAddress: a }: Buyer) => (
  <Panel title="Buyer">
    <Rows rows={[["Name", contact?.name], ["Company", contact?.company], ["Phone", contact && <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="text-primary hover:underline">{contact.phone}</a>], ["Email", contact?.email], ["Purchase order", contact?.purchaseOrder], ["Deliver to", a && `${a.street}, ${a.city}, ${a.country}`]]} />
  </Panel>
);
const Back = () => <Link href="/admin/orders" className="-mb-4 self-start text-small text-text-secondary hover:underline">All orders</Link>;
const columns = "grid items-start gap-6 min-[1160px]:grid-cols-[minmax(0,1fr)_340px]";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireStaff();
  const orderId = toId((await params).id);
  if (!orderId) notFound();

  if (actor.role === "SUB_ADMIN") {
    const [order] = await findOrdersForBranch(actor.branchId, { orderId });
    if (!order) notFound();
    const delivery = deliveryStatus(order.paymentStatus, order.share.fulfilmentStatus);
    const url = `/api/admin/orders/${orderId}/fulfilment`;
    return (
      <>
        <Back />
        <PageTitle title={`Order ${order.reference}`}><span className="flex gap-2"><StatusBadge status={order.paymentStatus} />{delivery && <StatusBadge status={delivery} />}</span></PageTitle>
        <div className={columns}>
          <div className="flex min-w-0 flex-col gap-4">
            <Items items={order.items} />
            <p className="text-right">Your items: <b className="text-price tabular-nums">{money(order.share.subtotalCents)}</b></p>
          </div>
          <div className="flex flex-col gap-4">
            <Panel title="Delivery">
              {order.paymentStatus !== "PAID" ? <Note>{order.paymentStatus === "PENDING" ? "Not paid yet. Do not ship it." : "This order is not paid. Do not ship it."}</Note>
                : delivery === "TO_SHIP" ? <><p>Paid and ready to ship.</p><div><FormDialog variant="primary" label="Mark as shipped" title={`Mark ${order.reference} as shipped?`} url={url} body={{ status: "SHIPPED" }} done="Marked as shipped.">The buyer sees this in their account. It cannot be undone.</FormDialog></div></>
                : delivery === "SHIPPED" ? <><p>On its way to the buyer.</p><div><FormDialog variant="primary" label="Mark as delivered" title={`Mark ${order.reference} as delivered?`} url={url} body={{ status: "DELIVERED" }} done="Marked as delivered.">This cannot be undone.</FormDialog></div></>
                : <p>{delivery === "DELIVERED" ? "Delivered. Nothing left to do." : "This part was cancelled."}</p>}
            </Panel>
            <BuyerPanel contact={order.contact} shippingAddress={order.shippingAddress} />
          </div>
        </div>
      </>
    );
  }

  const [order, names] = await Promise.all([Order.findById(orderId).lean(), branchNames()]);
  if (!order?.payment) notFound();
  const { payment } = order;
  const mobile = payment.mobileMoney;
  const url = `/api/admin/orders/${orderId}/payment`;
  const due = payment.status === "PENDING" ? payBy(order.createdAt, payment.method) : null;
  const unshipped = order.branches.every((b) => b.fulfilmentStatus === "PENDING");
  return (
    <>
      <Back />
      <PageTitle title={`Order ${order.reference}`}><StatusBadge status={payment.status} /></PageTitle>
      <div className={columns}>
        <div className="flex min-w-0 flex-col gap-6">
          {order.branches.map((share) => {
            const delivery = deliveryStatus(payment.status, share.fulfilmentStatus);
            return (
              <section key={String(share.branchId)} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-3"><h2 className="text-card-title-h3">{names.get(String(share.branchId)) ?? "Removed branch"}</h2>{delivery && <StatusBadge status={delivery} />}</div>
                <Items items={order.items.filter((i) => i.branchId.equals(share.branchId))} />
                <p className="text-right text-text-secondary tabular-nums">Items {money(share.subtotalCents)}, commission {money(share.commissionCents)}, branch share <b className="text-text-primary">{money(share.payoutCents)}</b></p>
              </section>
            );
          })}
        </div>
        <div className="flex flex-col gap-4">
          <Panel title="Payment">
            <Rows rows={[
              ["Items", money(order.subtotalCents)],
              ["Shipping", order.shippingCents ? money(order.shippingCents) : "Free"],
              ["Total", <b key="t" className="text-price">{money(order.totalCents)}</b>],
              [`Commission (${order.commissionBps / 100}%)`, money(order.commissionCents)],
              ["Method", mobile ? (MOBILE_MONEY_PROVIDERS.find((p) => p.id === mobile.provider)?.label ?? mobile.provider) : "Bank transfer"],
              ["Pays from", mobile?.phone],
              ["Currency note", mobile?.currencyNote],
              ["Receipt", mobile?.transactionId],
              ["Charged", mobile?.chargedAmount && `${mobile.chargedAmount.toLocaleString("en-US")} ${mobile.chargedCurrency ?? ""}`],
              ["Ordered", formatDate(order.createdAt)],
              ["Pay by", due && formatDateTime(due)],
              ["Paid", payment.paidAt && formatDate(payment.paidAt)],
              ["Ended", payment.expiredAt && `Not paid in time, ${formatDateTime(payment.expiredAt)}`],
              ["Reason", mobile?.failureReason],
            ]} />
            {payment.status === "PENDING" && (
              <div className="flex flex-wrap gap-2">
                <FormDialog
                  variant="primary" label="Record payment" title={`Record payment of ${money(order.totalCents)}`} url={url} body={{ status: "PAID" }} submit="Mark as paid" done="Order marked as paid."
                  fields={mobile ? [
                    { name: "transactionId", label: "Receipt number", hint: "From the Mobile Money message." },
                    { name: "chargedCurrency", label: "Currency received", optional: true, hint: "Only if it was not US dollars, such as KES or SOS." },
                    { name: "chargedAmount", label: "Amount received", type: "decimal", optional: true },
                    { name: "currencyNote", label: "Currency note", optional: true, value: mobile.currencyNote ?? "" },
                  ] : []}
                >
                  Check first that the money has arrived. The branches can then ship the order.
                </FormDialog>
                <FormDialog label="Mark as failed" title={`Mark ${order.reference} as failed?`} url={url} body={{ status: "FAILED" }} danger done="Order marked as failed. The stock is back." fields={mobile ? [{ name: "failureReason", label: "Reason", optional: true }] : []}>
                  The order ends and its units go back into stock. This cannot be undone.
                </FormDialog>
              </div>
            )}
            {payment.status === "PAID" && (
              <div>
                <FormDialog label="Record refund" title={`Record a refund for ${order.reference}?`} url={url} body={{ status: "REFUNDED" }} danger done="Refund recorded.">
                  Send the {money(order.totalCents)} back yourself: this only records it. {unshipped ? "The branches can no longer ship the order." : "Part of this order is already shipped."} Units do not go back into stock by themselves. This cannot be undone.
                </FormDialog>
              </div>
            )}
          </Panel>
          <BuyerPanel contact={order.contact} shippingAddress={order.shippingAddress} />
        </div>
      </div>
    </>
  );
}
