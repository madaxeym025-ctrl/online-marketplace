import mongoose, { Schema } from "mongoose";
import { ACCOUNT_STATUSES, ROLES } from "../lib/constants";
import { emailField, onlyThroughSave } from "./helpers";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: emailField,
    phone: { type: String, trim: true, maxlength: 32 },
    /** Never returned unless a query asks for it with .select("+passwordHash"). */
    passwordHash: { type: String, select: false },
    role: { type: String, enum: ROLES, default: "CUSTOMER", required: true },
    /** Part of every session token. Raising it signs the user out everywhere. */
    sessionVersion: { type: Number, default: 0, required: true, select: false },
    /** Set for SUB_ADMIN and for nobody else. It decides which branch's data they reach. */
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", default: null },
    status: { type: String, enum: ACCOUNT_STATUSES, default: "ACTIVE", required: true },
  },
  { timestamps: true },
);

userSchema.pre("validate", function () {
  if (this.role === "SUB_ADMIN" && !this.branchId) {
    this.invalidate("branchId", "A SUB_ADMIN needs a branch.");
  }
  if (this.role !== "SUB_ADMIN" && this.branchId) {
    this.invalidate("branchId", "Only a SUB_ADMIN can belong to a branch.");
  }
});
userSchema.pre("save", function () {
  const sensitive = ["passwordHash", "role", "branchId", "status"].some((f) => this.isModified(f));
  if (!this.isNew && sensitive) this.$inc("sessionVersion", 1);
});
onlyThroughSave(userSchema, ["role", "branchId", "status", "passwordHash", "sessionVersion"]);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, branchId: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ branchId: 1 }, { partialFilterExpression: { role: "SUB_ADMIN" } });

const createModel = () => mongoose.model("User", userSchema);
export const User = (mongoose.models.User as ReturnType<typeof createModel>) ?? createModel();
