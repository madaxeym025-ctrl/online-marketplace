import mongoose, { Schema } from "mongoose";
import { addInboxRules, cents, emailField, inboxFields, wholeNumber } from "./helpers";

/**
 * Goes to the Super Admin inbox, like a contact message. It has no branchId on purpose:
 * the selling branch sees it only after a Super Admin assigns it.
 */
const quoteRequestSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productTitle: { type: String, required: true, trim: true },
    quantity: { ...wholeNumber(1), required: true },
    targetUnitPriceCents: { ...cents(1), default: null },
    email: emailField,
    note: { type: String, default: "", trim: true, maxlength: 5000 },
    ...inboxFields,
  },
  { timestamps: true, optimisticConcurrency: true },
);
addInboxRules(quoteRequestSchema);
quoteRequestSchema.index({ productId: 1 });

const createModel = () => mongoose.model("QuoteRequest", quoteRequestSchema);
export const QuoteRequest =
  (mongoose.models.QuoteRequest as ReturnType<typeof createModel>) ?? createModel();
