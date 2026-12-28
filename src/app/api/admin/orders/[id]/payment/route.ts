import { z } from "zod";
import { idFrom, readBody, route, text } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { returnStock } from "@/lib/checkout-stock";
import { HttpError, notFound } from "@/lib/errors";
import { Order } from "@/models";

const input = z.discriminatedUnion("status", [
  z.strictObject({
    status: z.literal("PAID"),
    /** The Mobile Money receipt number. The Order model requires it for that method. */
    transactionId: text(100).optional(),
    chargedCurrency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a code such as KES.").optional(),
    chargedAmount: z.number().positive().optional(),
    currencyNote: text(200).optional(),
  }),
  z.strictObject({ status: z.literal("FAILED"), failureReason: text(500).optional() }),
  z.strictObject({ status: z.literal("REFUNDED") }),
]);

/**
 * Records a payment by hand, until the providers' own callbacks are connected.
 * PENDING becomes PAID or FAILED, and PAID can become REFUNDED. FAILED returns the stock.
 */
export const PATCH = route<{ id: string }>(async (request, params) => {
  await requireRole("SUPER_ADMIN");
  const { status, ...details } = await readBody(request, input);
  const order = await Order.findById(idFrom(params, "Order"));
  if (!order?.payment) throw notFound("Order");
  const { payment } = order;
  if (payment.status !== (status === "REFUNDED" ? "PAID" : "PENDING")) {
    throw new HttpError(409, `A ${payment.status.toLowerCase()} order cannot become ${status.toLowerCase()}.`);
  }
  payment.status = status;
  if (status === "PAID") payment.paidAt = new Date();
  if (payment.mobileMoney) Object.assign(payment.mobileMoney, details);
  await order.save(); // Fails if someone else got here first, so stock is returned only once.
  if (status === "FAILED") await returnStock(order.items);
  return order;
});
