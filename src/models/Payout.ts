import mongoose, { Schema } from "mongoose";
import { cents, wholeNumber } from "./helpers";

/** Money the Super Admin sent to a branch, recorded by hand. A mistake is voided, never deleted. */
const payoutSchema = new Schema(
  {
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true, immutable: true },
    /** 1, 2, 3... for each branch. The unique index stops two people from recording one payout twice. */
    sequence: { ...wholeNumber(1), required: true, immutable: true },
    amountCents: { ...cents(1), required: true, immutable: true },
    /** The bank or Mobile Money receipt. */
    reference: { type: String, trim: true, maxlength: 100 },
    note: { type: String, trim: true, maxlength: 500 },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    voidedAt: { type: Date, default: null },
    voidedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);
payoutSchema.index({ branchId: 1, sequence: 1 }, { unique: true });
payoutSchema.index({ createdAt: -1 });

const createModel = () => mongoose.model("Payout", payoutSchema);
export const Payout = (mongoose.models.Payout as ReturnType<typeof createModel>) ?? createModel();
