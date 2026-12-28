import mongoose, { Schema } from "mongoose";
import { COMMISSION_BPS, SHIPPING } from "../lib/constants";
import { cents, wholeNumber } from "./helpers";

/** One document, "store". Read it through lib/settings.ts. Without it, the defaults apply. */
const settingsSchema = new Schema(
  {
    _id: { type: String, enum: ["store"], required: true },
    commissionBps: { ...wholeNumber(0), max: 5000, default: COMMISSION_BPS, required: true },
    shipping: {
      standardCents: { ...cents(), default: SHIPPING.standardCents, required: true },
      expressCents: { ...cents(), default: SHIPPING.expressCents, required: true },
      freightCents: { ...cents(), default: SHIPPING.freightCents, required: true },
      freeStandardFromCents: { ...cents(), default: SHIPPING.freeStandardFromCents, required: true },
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

const createModel = () => mongoose.model("Settings", settingsSchema);
export const Settings = (mongoose.models.Settings as ReturnType<typeof createModel>) ?? createModel();
