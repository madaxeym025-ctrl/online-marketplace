import { z } from "zod";
import { readBody, route, wholeNumber } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { Settings } from "@/models";

const price = wholeNumber(0).max(100_000_000);
const input = z.strictObject({
  commissionBps: wholeNumber(0).max(5000, "Enter a rate from 0 to 50."),
  shipping: z.strictObject({ standardCents: price, expressCents: price, freightCents: price, freeStandardFromCents: price }),
});

/** Applies to new orders. Each order keeps the commission and shipping it was placed with. */
export const PUT = route(async (request) => {
  const actor = await requireRole("SUPER_ADMIN");
  const body = await readBody(request, input);
  await Settings.updateOne({ _id: "store" }, { $set: { ...body, updatedBy: actor.id } }, { upsert: true, runValidators: true });
  return getSettings();
});
