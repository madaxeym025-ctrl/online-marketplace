import { idFrom, route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { notFound } from "@/lib/errors";
import { findOrdersForBranch, Order } from "@/models";

export const GET = route<{ id: string }>(async (_request, params) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  const orderId = idFrom(params, "Order");
  const order =
    actor.role === "SUB_ADMIN"
      ? (await findOrdersForBranch(actor.branchId, { orderId }))[0]
      : await Order.findById(orderId).lean();
  if (!order) throw notFound("Order");
  return order;
});
