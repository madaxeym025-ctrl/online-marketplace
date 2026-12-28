import mongoose, { Schema } from "mongoose";

/** Counters for lib/rate-limit.ts. MongoDB deletes them after they expire. */
const rateLimitSchema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, default: 0, required: true },
  expiresAt: { type: Date, required: true },
});
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const createModel = () => mongoose.model("RateLimit", rateLimitSchema);
export const RateLimit =
  (mongoose.models.RateLimit as ReturnType<typeof createModel>) ?? createModel();
