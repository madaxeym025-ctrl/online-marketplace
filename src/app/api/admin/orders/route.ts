import { z } from "zod";
import { pageQuery, readQuery, route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { PAYMENT_STATUSES } from "@/lib/constants";
import { findOrdersForBranch, Order } from "@/models";

const query = z.object({ ...pageQuery, paymentStatus: z.enum(PAYMENT_STATUSES).optional() });

/** A SUPER_ADMIN sees whole orders. A SUB_ADMIN sees only their branch's part of each. */
export const GET = route(async (request) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  const { page, limit, paymentStatus } = readQuery(request, query);
  const skip = (page - 1) * limit;
  if (actor.role === "SUB_ADMIN") {
    const [items, total] = await Promise.all([
      findOrdersForBranch(actor.branchId, { skip, limit }),
      Order.countDocuments({ "branches.branchId": actor.branchId }),
    ]);
    return { items, total, page, limit };
  }
  const filter = paymentStatus ? { "payment.status": paymentStatus } : {};
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  return { items, total, page, limit };
});
