import "server-only";
import mongoose from "mongoose";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { Branch, BranchOrder, branchOrderMatch, ContactMessage, Order, QuoteRequest } from "@/models";
import { branchScope, getActor, type Actor } from "./auth";
import { expireOrdersLater } from "./order-expiry";

export type Staff = Actor & { role: "SUPER_ADMIN" | "SUB_ADMIN" };
export const PAGE_SIZE = 20;

const currentActor = cache(async () => {
  await connection();
  expireOrdersLater();
  return getActor();
});

/** Start EVERY dashboard page with one of these two. The layout's own check does not protect a page. */
export async function requireStaff(): Promise<Staff> {
  const actor = await currentActor();
  if (!actor) redirect("/login");
  if (actor.role === "CUSTOMER") redirect("/account");
  return actor as Staff;
}
export async function requireSuperAdmin() {
  const actor = await requireStaff();
  if (actor.role !== "SUPER_ADMIN") notFound();
  return actor;
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export async function readParams(searchParams: SearchParams) {
  const raw = await searchParams;
  const get = (key: string) => ([raw[key] ?? ""].flat()[0] ?? "").trim().slice(0, 100);
  const page = /^[1-9]\d{0,3}$/.test(get("page")) ? Number(get("page")) : 1;
  return {
    get,
    page,
    skip: (page - 1) * PAGE_SIZE,
    oneOf: <T extends string>(key: string, allowed: readonly T[]) => allowed.find((v) => v === get(key)),
  };
}
export const toId = (value: string) => (/^[0-9a-f]{24}$/i.test(value) ? new mongoose.Types.ObjectId(value) : null);
/** "Contains", ignoring case. The text is escaped, so it is never read as a pattern. */
export const contains = (text: string) => ({ $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" });

export const branchList = cache(async () => {
  const branches = await Branch.find().sort({ name: 1 }).select("name status").lean();
  return branches.map((b) => ({ id: String(b._id), name: b.name, status: b.status }));
});
export async function branchNames() {
  return new Map((await branchList()).map((b) => [b.id, b.name]));
}

/** Orders of one branch that are paid and at this point of their delivery. */
export const shareIs = (branchId: mongoose.Types.ObjectId, fulfilmentStatus: string) => ({
  "payment.status": "PAID",
  branches: { $elemMatch: { branchId, fulfilmentStatus } },
});

/** What waits for this person, for the numbers in the menu. */
export async function waitingCounts(actor: Staff) {
  const scope = branchScope(actor, "assignedBranchId");
  const open = { status: { $in: ["UNASSIGNED", "ASSIGNED"] as const }, ...scope };
  const [orders, restock, messages, quotes] = await Promise.all([
    actor.role === "SUB_ADMIN"
      ? Order.countDocuments(branchOrderMatch(actor.branchId, shareIs(actor.branchId, "PENDING")))
      : Order.countDocuments({ "payment.status": "PENDING" }),
    actor.role === "SUPER_ADMIN" ? BranchOrder.countDocuments({ status: "PENDING" }) : 0,
    ContactMessage.countDocuments(open),
    QuoteRequest.countDocuments(open),
  ]);
  return { orders, restock, messages, quotes };
}

const monthStart = (date: Date, shift: number) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + shift, 1));

/** Sales of paid orders, counted in the month they were paid. Shipping is left out. Months are in UTC. */
export async function salesReport(months: number, now = new Date()) {
  const start = monthStart(now, 1 - months);
  const before = monthStart(start, -months);
  // The same number of days as this period so far, so that a month in progress compares fairly.
  const beforeEnd = new Date(Math.min(before.getTime() + (now.getTime() - start.getTime()), start.getTime()));
  const paid = (from: Date, to: Date) => ({ "payment.status": "PAID", "payment.paidAt": { $gte: from, $lt: to } });
  const end = new Date(now.getTime() + 1);
  const totals = (from: Date, to: Date) =>
    Order.aggregate<{ sales: number; commission: number; orders: number }>([
      { $match: paid(from, to) },
      { $group: { _id: null, sales: { $sum: "$subtotalCents" }, commission: { $sum: "$commissionCents" }, orders: { $sum: 1 } } },
    ]).then(([t]) => t ?? { sales: 0, commission: 0, orders: 0 });

  const [current, previous, byMonth, byBranch, names] = await Promise.all([
    totals(start, end),
    totals(before, beforeEnd),
    Order.aggregate<{ _id: { month: string; pricing: "RETAIL" | "WHOLESALE" }; total: number }>([
      { $match: paid(start, end) },
      { $unwind: "$items" },
      {
        $group: {
          _id: { month: { $dateToString: { date: "$payment.paidAt", format: "%Y-%m" } }, pricing: "$items.pricing" },
          total: { $sum: "$items.lineTotalCents" },
        },
      },
    ]),
    Order.aggregate<{ _id: mongoose.Types.ObjectId; sales: number; commission: number; payout: number; orders: number }>([
      { $match: paid(start, end) },
      { $unwind: "$branches" },
      {
        $group: {
          _id: "$branches.branchId",
          sales: { $sum: "$branches.subtotalCents" },
          commission: { $sum: "$branches.commissionCents" },
          payout: { $sum: "$branches.payoutCents" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { sales: -1 } },
    ]),
    branchNames(),
  ]);
  return {
    current,
    previous,
    months: Array.from({ length: months }, (_, i) => {
      const date = monthStart(start, i);
      const key = date.toISOString().slice(0, 7);
      const sum = (pricing: string) => byMonth.find((r) => r._id.month === key && r._id.pricing === pricing)?.total ?? 0;
      return {
        label: date.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
        year: date.getUTCFullYear(),
        retail: sum("RETAIL"),
        wholesale: sum("WHOLESALE"),
      };
    }),
    branches: byBranch.map((b) => ({ ...b, id: String(b._id), name: names.get(String(b._id)) ?? "Removed branch" })),
  };
}
