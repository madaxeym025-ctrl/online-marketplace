import { z } from "zod";
import { objectId, readBody, route, text, wholeNumber } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { HttpError, notFound } from "@/lib/errors";
import { money } from "@/lib/format";
import { branchBalances } from "@/lib/payouts";
import { Branch, Payout } from "@/models";

const input = z.strictObject({
  branchId: objectId,
  amountCents: wholeNumber(1),
  /** The number this payout will get. It is refused if someone recorded another one meanwhile. */
  sequence: wholeNumber(1),
  reference: text(100).optional(),
  note: text(500).optional(),
});
const conflict = () => new HttpError(409, "Another payout was just recorded for this branch. Reload and check the balance.");

/** Records money that was already sent. It does not send any. */
export const POST = route(async (request) => {
  const actor = await requireRole("SUPER_ADMIN");
  const body = await readBody(request, input);
  if (!(await Branch.exists({ _id: body.branchId }))) throw notFound("Branch");
  const { owed, nextSequence } = (await branchBalances(body.branchId))(String(body.branchId));
  if (body.sequence !== nextSequence) throw conflict();
  if (body.amountCents > owed) {
    throw new HttpError(400, "Check the marked fields.", { amountCents: `Enter ${money(Math.max(0, owed))} or less.` });
  }
  await Payout.init(); // The unique index must exist before the first payout.
  try {
    return await Payout.create({ ...body, recordedBy: actor.id });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw conflict();
    throw error;
  }
}, 201);
