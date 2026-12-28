import { z } from "zod";
import { email, idFrom, readBody, route, text } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { ACCOUNT_STATUSES } from "@/lib/constants";
import { notFound } from "@/lib/errors";
import { Branch } from "@/models";

const input = z
  .strictObject({ name: text(120), email, phone: text(32), address: text(300), status: z.enum(ACCOUNT_STATUSES) })
  .partial();

/**
 * Suspending a branch hides its products and locks out its staff at once.
 * Its messages and quotes stay assigned to it, on purpose.
 */
export const PATCH = route<{ id: string }>(async (request, params) => {
  await requireRole("SUPER_ADMIN");
  const body = await readBody(request, input);
  const branch = await Branch.findById(idFrom(params, "Branch"));
  if (!branch) throw notFound("Branch");
  return branch.set(body).save();
});
