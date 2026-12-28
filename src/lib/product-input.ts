import { z } from "zod";
import { text, wholeNumber } from "./api";
import { CATEGORIES, PRODUCT_BADGES } from "./constants";

/** What staff may set on a product. Ratings, MOQ and the branch are not among them. */
export const productInput = z.strictObject({
  title: text(200),
  description: z.string().trim().max(5000).optional(),
  category: z.enum(CATEGORIES),
  retailPriceCents: wholeNumber(1),
  compareAtCents: wholeNumber(1).nullable().optional(),
  tiers: z.array(z.strictObject({ minQty: wholeNumber(2), unitPriceCents: wholeNumber(1) })).max(5).optional(),
  stock: wholeNumber(0),
  images: z
    .array(z.strictObject({ url: z.url({ protocol: /^https$/ }).max(2000), alt: z.string().trim().max(200).default("") }))
    .max(8)
    .optional(),
  specs: z.array(z.strictObject({ label: text(60), value: text(200) })).max(30).optional(),
  badge: z.enum(PRODUCT_BADGES).nullable().optional(),
});
