import mongoose, { Schema } from "mongoose";
import { INBOX_STATUSES } from "../lib/constants";

const isInteger = {
  // null means "not set" on optional fields. `required` handles the others.
  validator: (value: number | null) => value === null || Number.isInteger(value),
  message: "{PATH} must be a whole number.",
};

/** Integer US cents. */
export const cents = (min = 0) => ({ type: Number, min, validate: isInteger });
export const wholeNumber = (min = 0) => ({ type: Number, min, validate: isInteger });

export const emailField = {
  type: String,
  required: true,
  trim: true,
  lowercase: true,
  maxlength: 254,
  match: [/^\S+@\S+\.\S+$/, "Enter an email such as name@example.com."] as [RegExp, string],
};

/**
 * Rules that span several fields run in `pre("validate")`, which query updates skip.
 * This rejects query updates of those fields, so that they can only change through
 * `doc.save()`. `Model.bulkWrite` and the raw driver are not covered: do not use them here.
 */
export function onlyThroughSave(schema: Schema, fields: string[]) {
  const guarded = (path: string) => fields.includes(path.split(".")[0]);

  schema.pre(["updateOne", "updateMany", "findOneAndUpdate"], function () {
    const update = this.getUpdate();
    if (!update) return;
    if (Array.isArray(update)) throw new Error("Pipeline updates are not allowed on this model.");
    for (const [key, value] of Object.entries(update)) {
      const paths = key.startsWith("$") ? Object.keys(value ?? {}) : [key];
      // $rename writes to its values, too.
      if (key === "$rename") paths.push(...Object.values(value as Record<string, string>));
      const hit = paths.find(guarded);
      if (hit) throw new Error(`Change "${hit}" with doc.save(), not with a query update.`);
    }
  });
  schema.pre(["replaceOne", "findOneAndReplace"], function () {
    throw new Error("Replacing documents is not allowed on this model. Use doc.save().");
  });
}

const replySchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    /** The branch that replied. null = the Super Admin. */
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", default: null },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

/**
 * Fields shared by everything that lands in the Super Admin inbox.
 * A new item is unassigned, and a branch sees it only once a Super Admin assigns it.
 */
export const inboxFields = {
  assignedBranchId: { type: Schema.Types.ObjectId, ref: "Branch", default: null },
  assignedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  assignedAt: { type: Date, default: null },
  replies: { type: [replySchema], default: [] },
  /** Worked out from the assignment and the replies before each save. */
  status: { type: String, enum: INBOX_STATUSES, default: "UNASSIGNED", required: true },
};

export function addInboxRules(schema: Schema) {
  schema.pre("validate", function () {
    const assigned = this.get("assignedBranchId");
    const replies = this.get("replies") as mongoose.Types.DocumentArray<unknown>;
    this.set("status", replies.length ? "REPLIED" : assigned ? "ASSIGNED" : "UNASSIGNED");
  });
  onlyThroughSave(schema, ["assignedBranchId", "replies", "status"]);

  // Branch inbox: always filtered by assignedBranchId first.
  schema.index({ assignedBranchId: 1, status: 1, createdAt: -1 });
  schema.index({ assignedBranchId: 1, createdAt: -1 });
  // Super Admin inbox.
  schema.index({ status: 1, createdAt: -1 });
  schema.index({ createdAt: -1 });
}
