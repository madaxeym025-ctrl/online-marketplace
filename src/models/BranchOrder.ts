import mongoose, { Schema } from "mongoose";
import { BRANCH_ORDER_STATUSES } from "../lib/constants";
import { newReference } from "../lib/reference";
import { wholeNumber } from "./helpers";

const itemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    /** Copied, so that history survives a renamed or deleted product. */
    title: { type: String, required: true, trim: true },
    quantity: { ...wholeNumber(1), required: true },
  },
  { _id: false },
);

/** A restock request from a branch to the Super Admin. Customer orders are in Order. */
const branchOrderSchema = new Schema(
  {
    reference: { type: String, default: () => newReference("RS"), required: true, immutable: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true, immutable: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    items: {
      type: [itemSchema],
      validate: [
        {
          validator: (items: unknown[]) => items.length > 0,
          message: "Add at least one product.",
        },
        {
          validator: (items: { productId: unknown }[]) =>
            new Set(items.map((i) => String(i.productId))).size === items.length,
          message: "A product is listed twice.",
        },
      ],
    },
    note: { type: String, default: "", trim: true, maxlength: 1000 },
    status: { type: String, enum: BRANCH_ORDER_STATUSES, default: "PENDING", required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: { type: Date, default: null },
    fulfilledAt: { type: Date, default: null },
  },
  { timestamps: true, optimisticConcurrency: true },
);

branchOrderSchema.index({ reference: 1 }, { unique: true });
branchOrderSchema.index({ branchId: 1, status: 1, createdAt: -1 });
branchOrderSchema.index({ branchId: 1, createdAt: -1 });
branchOrderSchema.index({ status: 1, createdAt: -1 });

const createModel = () => mongoose.model("BranchOrder", branchOrderSchema);
export const BranchOrder =
  (mongoose.models.BranchOrder as ReturnType<typeof createModel>) ?? createModel();
