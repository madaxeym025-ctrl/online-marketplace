import mongoose, { Schema } from "mongoose";
import { CATEGORIES, PRODUCT_BADGES } from "../lib/constants";
import { tierProblem } from "../lib/pricing";
import { cents, onlyThroughSave, wholeNumber } from "./helpers";

const tierSchema = new Schema(
  {
    minQty: { ...wholeNumber(2), required: true },
    unitPriceCents: { ...cents(1), required: true },
  },
  { _id: false },
);

const imageSchema = new Schema(
  { url: { type: String, required: true }, alt: { type: String, default: "", trim: true } },
  { _id: false },
);

const specSchema = new Schema(
  { label: { type: String, required: true, trim: true }, value: { type: String, required: true, trim: true } },
  { _id: false },
);

const productSchema = new Schema(
  {
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true, immutable: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", trim: true, maxlength: 5000 },
    category: { type: String, enum: CATEGORIES, required: true },
    /** USD, in cents. */
    retailPriceCents: { ...cents(1), required: true },
    /** The old price, shown struck through. */
    compareAtCents: { ...cents(1), default: null },
    /** Wholesale price ladder, from the MOQ upwards. Empty = retail only. */
    tiers: { type: [tierSchema], default: [] },
    /** Minimum wholesale order. Always copied from the first tier; null = retail only. */
    moq: { ...wholeNumber(2), default: null },
    stock: { ...wholeNumber(0), default: 0, required: true },
    images: { type: [imageSchema], default: [] },
    specs: { type: [specSchema], default: [] },
    badge: { type: String, enum: [...PRODUCT_BADGES, null], default: null },
    ratingAverage: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { ...wholeNumber(0), default: 0 },
  },
  { timestamps: true },
);

productSchema.pre("validate", function () {
  this.moq = this.tiers.length ? this.tiers[0].minQty : null;
  const problem = tierProblem(this.retailPriceCents, this.tiers);
  if (problem) this.invalidate("tiers", problem);
  if (this.compareAtCents != null && this.compareAtCents <= this.retailPriceCents) {
    this.invalidate("compareAtCents", "The old price must be above the retail price.");
  }
});
// Stock stays open to atomic $inc updates, which checkout needs.
onlyThroughSave(productSchema, ["retailPriceCents", "compareAtCents", "tiers", "moq"]);

// Branch dashboard.
productSchema.index({ branchId: 1, createdAt: -1 });
productSchema.index({ branchId: 1, category: 1 });
productSchema.index({ branchId: 1, stock: 1 });
// Public catalog.
productSchema.index({ category: 1, retailPriceCents: 1 });
productSchema.index({ retailPriceCents: 1 });
productSchema.index({ moq: 1 });
productSchema.index({ title: "text", description: "text" }, { weights: { title: 5, description: 1 } });

const createModel = () => mongoose.model("Product", productSchema);
export const Product = (mongoose.models.Product as ReturnType<typeof createModel>) ?? createModel();
