import mongoose, { Schema, type Types } from "mongoose";
import {
  COMMISSION_BPS,
  FULFILMENT_STATUSES,
  normalizeProvider,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../lib/constants";
import { commissionFor } from "../lib/pricing";
import { newReference } from "../lib/reference";
import { cents, emailField, onlyThroughSave, wholeNumber } from "./helpers";

/** Prices and names are copied at purchase, so later product edits never change an order. */
const itemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    title: { type: String, required: true, trim: true },
    quantity: { ...wholeNumber(1), required: true },
    unitPriceCents: { ...cents(1), required: true },
    pricing: { type: String, enum: ["RETAIL", "WHOLESALE"], required: true },
    lineTotalCents: { ...cents(), required: true },
  },
  { _id: false },
);

/** One branch's share of the order: what it sold, what the platform keeps, and its delivery. */
const branchShareSchema = new Schema(
  {
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    subtotalCents: { ...cents(), required: true },
    commissionCents: { ...cents(), required: true },
    payoutCents: { ...cents(), required: true },
    fulfilmentStatus: { type: String, enum: FULFILMENT_STATUSES, default: "PENDING", required: true },
  },
  { _id: false },
);

const mobileMoneySchema = new Schema(
  {
    /** Normally one of MOBILE_MONEY_PROVIDERS, but not limited to them. */
    provider: { type: String, required: true, maxlength: 40, set: normalizeProvider },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^\+[1-9]\d{6,14}$/, "Use the international format, such as +254712345678."],
    },
    /** The provider's id for the payment prompt. Its callback is matched on this. */
    requestId: { type: String, trim: true },
    /** The provider's receipt number, once paid. */
    transactionId: { type: String, trim: true },
    /** What the phone was charged, when the provider does not charge in USD. */
    chargedCurrency: { type: String, uppercase: true, match: /^[A-Z]{3}$/ },
    chargedAmount: { type: Number, min: 0 },
    /** Free text on the local currency, such as "Paid 1,300 KES at 130". */
    currencyNote: { type: String, trim: true, maxlength: 200 },
    requestedAt: { type: Date },
    failureReason: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    reference: { type: String, default: () => newReference("MK"), required: true, immutable: true },
    /** null = guest checkout. */
    customerId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    contact: {
      name: { type: String, required: true, trim: true, maxlength: 120 },
      email: emailField,
      phone: { type: String, required: true, trim: true, maxlength: 32 },
      company: { type: String, trim: true, maxlength: 120 },
      purchaseOrder: { type: String, trim: true, maxlength: 60 },
    },
    shippingAddress: {
      street: { type: String, required: true, trim: true, maxlength: 200 },
      city: { type: String, required: true, trim: true, maxlength: 120 },
      country: { type: String, required: true, trim: true, maxlength: 80 },
    },
    items: {
      type: [itemSchema],
      validate: { validator: (v: unknown[]) => v.length > 0, message: "An order needs an item." },
    },

    /** Worked out from the items before each save, like every total below. */
    branches: { type: [branchShareSchema], default: [] },
    currency: { type: String, enum: ["USD"], default: "USD", required: true },
    subtotalCents: { ...cents(), required: true },
    shippingCents: { ...cents(), default: 0, required: true },
    totalCents: { ...cents(), required: true },
    /** Kept on the order, so that a later rate change does not touch old orders. */
    commissionBps: { ...wholeNumber(0), max: 10_000, default: COMMISSION_BPS, required: true, immutable: true },
    commissionCents: { ...cents(), required: true },

    payment: {
      method: { type: String, enum: PAYMENT_METHODS, required: true },
      status: { type: String, enum: PAYMENT_STATUSES, default: "PENDING", required: true },
      paidAt: { type: Date, default: null },
      /** Set when the order failed because nobody paid in time. See lib/order-expiry.ts. */
      expiredAt: { type: Date, default: null },
      mobileMoney: { type: mobileMoneySchema },
    },
  },
  {
    timestamps: true,
    // Two people changing one order at once: the second save fails instead of overwriting.
    optimisticConcurrency: true,
  },
);

orderSchema.pre("validate", function () {
  const subtotals = new Map<string, number>();
  for (const item of this.items) {
    item.lineTotalCents = item.unitPriceCents * item.quantity;
    const key = String(item.branchId);
    subtotals.set(key, (subtotals.get(key) ?? 0) + item.lineTotalCents);
  }
  const before = new Map(this.branches.map((b) => [String(b.branchId), b.fulfilmentStatus]));
  const shares = [...subtotals].map(([branchId, subtotalCents]) => {
    const commissionCents = commissionFor(subtotalCents, this.commissionBps);
    return {
      branchId: new mongoose.Types.ObjectId(branchId),
      subtotalCents,
      commissionCents,
      payoutCents: subtotalCents - commissionCents,
      fulfilmentStatus: before.get(branchId) ?? "PENDING",
    };
  });
  this.set("branches", shares);
  this.subtotalCents = shares.reduce((sum, s) => sum + s.subtotalCents, 0);
  this.commissionCents = shares.reduce((sum, s) => sum + s.commissionCents, 0);
  this.totalCents = this.subtotalCents + this.shippingCents;

  const payment = this.payment;
  if (payment?.method === "MOBILE_MONEY") {
    if (!payment.mobileMoney) {
      this.invalidate("payment.mobileMoney", "Mobile Money needs a provider and a phone number.");
    } else if (payment.status === "PAID" && !payment.mobileMoney.transactionId) {
      this.invalidate("payment.mobileMoney.transactionId", "A paid order needs the receipt number.");
    }
  }
});
onlyThroughSave(orderSchema, [
  "items",
  "branches",
  "subtotalCents",
  "shippingCents",
  "totalCents",
  "commissionBps",
  "commissionCents",
  "payment",
]);

orderSchema.index({ reference: 1 }, { unique: true });
// Branch isolation.
orderSchema.index({ "branches.branchId": 1, createdAt: -1 });
orderSchema.index({ "branches.branchId": 1, "branches.fulfilmentStatus": 1, createdAt: -1 });
// A customer's own orders, and the Super Admin transactions table.
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ "payment.status": 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });
// Sales figures count an order in the month it was paid.
orderSchema.index({ "payment.status": 1, "payment.paidAt": 1 });
// A repeated provider callback can never pay for two orders.
for (const field of ["requestId", "transactionId"]) {
  const path = `payment.mobileMoney.${field}`;
  orderSchema.index(
    { "payment.mobileMoney.provider": 1, [path]: 1 },
    { unique: true, partialFilterExpression: { [path]: { $type: "string" } } },
  );
}

const createModel = () => mongoose.model("Order", orderSchema);
export const Order = (mongoose.models.Order as ReturnType<typeof createModel>) ?? createModel();

/** Selects orders that hold something of this branch. `where` can only narrow that down. */
export const branchOrderMatch = (branchId: Types.ObjectId, where: Record<string, unknown> = {}) => ({
  $and: [{ "branches.branchId": branchId }, where],
});

/**
 * The only way a branch may read orders. An order can hold items of several branches, so this
 * removes the other branches' items and shares, and the order-wide totals.
 */
export function findOrdersForBranch(
  branchId: Types.ObjectId,
  { limit = 50, skip = 0, orderId, where }: { limit?: number; skip?: number; orderId?: Types.ObjectId; where?: Record<string, unknown> } = {},
) {
  const own = (path: string) => ({
    $filter: { input: `$${path}`, as: "x", cond: { $eq: ["$$x.branchId", branchId] } },
  });
  return Order.aggregate([
    { $match: branchOrderMatch(branchId, { ...where, ...(orderId && { _id: orderId }) }) },
    { $sort: { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit },
    {
      $project: {
        reference: 1,
        createdAt: 1,
        contact: 1,
        shippingAddress: 1,
        paymentStatus: "$payment.status",
        items: own("items"),
        share: { $first: own("branches") },
      },
    },
  ]);
}
