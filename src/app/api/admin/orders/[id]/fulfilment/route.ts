import { z } from "zod";
import { idFrom, readBody, route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { HttpError, notFound } from "@/lib/errors";
import { findOrdersForBranch, Order } from "@/models";

/** A branch reports its own part of a paid order as SHIPPED, then DELIVERED. */
export const PATCH = route<{ id: string }>(async (request, params) => {
  const actor = await requireRole("SUB_ADMIN");
  const { status } = await readBody(request, z.strictObject({ status: z.enum(["SHIPPED", "DELIVERED"]) }));
  const orderId = idFrom(params, "Order");
  const order = await Order.findOne({ _id: orderId, "branches.branchId": actor.branchId });
  const share = order?.branches.find((b) => b.branchId.equals(actor.branchId));
  if (!order || !share) throw notFound("Order");
  if (order.payment?.status !== "PAID") throw new HttpError(409, "This order is not paid.");
  if (share.fulfilmentStatus !== (status === "SHIPPED" ? "PENDING" : "SHIPPED")) {
    throw new HttpError(409, `A ${share.fulfilmentStatus.toLowerCase()} order cannot become ${status.toLowerCase()}.`);
  }
  share.fulfilmentStatus = status;
  await order.save();
  return (await findOrdersForBranch(actor.branchId, { orderId }))[0];
});
