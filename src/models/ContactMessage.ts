import mongoose, { Schema } from "mongoose";
import { CONTACT_TOPICS } from "../lib/constants";
import { addInboxRules, emailField, inboxFields } from "./helpers";

const contactMessageSchema = new Schema(
  {
    // The Contact form has these four fields only.
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: emailField,
    topic: { type: String, enum: CONTACT_TOPICS, required: true },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    ...inboxFields,
  },
  { timestamps: true, optimisticConcurrency: true },
);
addInboxRules(contactMessageSchema);

const createModel = () => mongoose.model("ContactMessage", contactMessageSchema);
export const ContactMessage =
  (mongoose.models.ContactMessage as ReturnType<typeof createModel>) ?? createModel();
