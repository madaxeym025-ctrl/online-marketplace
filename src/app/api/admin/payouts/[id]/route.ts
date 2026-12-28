import { z } from "zod";
import { idFrom, readBody, route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { HttpError, notFound } from "@/lib/errors";
import { Payout } from "@/models";

/** Voids a payout that was recorded by mistake. It stays in the history, and the balance goes back up. */
export const PATCH = route<{ id: string }>(async (request, params) => {
  const actor = await requireRole("SUPER_ADMIN");
  await readBody(request, z.strictObject({ status: z.literal("VOID") }));
  const _id = idFrom(params, "Payout");
  const payout = await Payout.findOneAndUpdate({ _id, voidedAt: null }, { voidedAt: new Date(), voidedBy: actor.id }, { returnDocument: "after" }).lean();
  if (payout) return payout;
  if (await Payout.exists({ _id })) throw new HttpError(409, "This payout is already void.");
  throw notFound("Payout");
});
