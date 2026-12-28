import "server-only";
import type { Types } from "mongoose";
import { Order, Payout } from "@/models";

/**
 * What each branch has earned, been paid and is still owed. Earnings are its share of PAID orders,
 * so a refund lowers the balance, even below zero. Later earnings then make up for it.
 */
export async function branchBalances(branchId?: Types.ObjectId) {
  const [earned, paid] = await Promise.all([
    Order.aggregate<{ _id: Types.ObjectId; earned: number; undelivered: number }>([
      { $match: { "payment.status": "PAID", ...(branchId && { "branches.branchId": branchId }) } },
      { $unwind: "$branches" },
      ...(branchId ? [{ $match: { "branches.branchId": branchId } }] : []),
      {
        $group: {
          _id: "$branches.branchId",
          earned: { $sum: "$branches.payoutCents" },
          undelivered: { $sum: { $cond: [{ $eq: ["$branches.fulfilmentStatus", "DELIVERED"] }, 0, "$branches.payoutCents"] } },
        },
      },
    ]),
    Payout.aggregate<{ _id: Types.ObjectId; paid: number; last: number }>([
      ...(branchId ? [{ $match: { branchId } }] : []),
      {
        $group: {
          _id: "$branchId",
          paid: { $sum: { $cond: [{ $eq: ["$voidedAt", null] }, "$amountCents", 0] } },
          last: { $max: "$sequence" },
        },
      },
    ]),
  ]);
  return (id: string) => {
    const e = earned.find((r) => String(r._id) === id);
    const p = paid.find((r) => String(r._id) === id);
    const total = e?.earned ?? 0;
    const sent = p?.paid ?? 0;
    return { earned: total, undelivered: e?.undelivered ?? 0, paid: sent, owed: total - sent, nextSequence: (p?.last ?? 0) + 1 };
  };
}
