import mongoose, { Schema } from "mongoose";
import { ACCOUNT_STATUSES } from "../lib/constants";
import { emailField } from "./helpers";

const branchSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."],
    },
    email: emailField,
    phone: { type: String, trim: true, maxlength: 32 },
    address: { type: String, trim: true, maxlength: 300 },
    /** Only products of ACTIVE branches are for sale. */
    status: { type: String, enum: ACCOUNT_STATUSES, default: "PENDING", required: true },
  },
  { timestamps: true },
);

branchSchema.index({ slug: 1 }, { unique: true });
branchSchema.index({ status: 1, name: 1 });

const createModel = () => mongoose.model("Branch", branchSchema);
export const Branch = (mongoose.models.Branch as ReturnType<typeof createModel>) ?? createModel();
