import { z } from "zod";
import { idFrom, readBody, route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { returnStock } from "@/lib/checkout-stock";
import { HttpError, notFound } from "@/lib/errors";
import { BranchOrder } from "@/models";

/** PENDING, then APPROVED, then FULFILLED. Fulfilling adds the units to the branch's stock. */
export const PATCH = route<{ id: string }>(async (request, params) => {
  const actor = await requireRole("SUPER_ADMIN");
  const { status } = await readBody(request, z.strictObject({ status: z.enum(["APPROVED", "FULFILLED"]) }));
  const order = await BranchOrder.findById(idFrom(params, "Request"));
  if (!order) throw notFound("Request");
  if (order.status !== (status === "APPROVED" ? "PENDING" : "APPROVED")) {
    throw new HttpError(409, `A ${order.status.toLowerCase()} request cannot become ${status.toLowerCase()}.`);
  }
  order.status = status;
  if (status === "APPROVED") order.set({ approvedBy: actor.id, approvedAt: new Date() });
  else order.fulfilledAt = new Date();
  await order.save(); // Fails if someone else got here first, so stock is added only once.
  if (status === "FULFILLED") await returnStock(order.items);
  return order;
});
