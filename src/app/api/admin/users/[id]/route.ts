import { z } from "zod";
import { idFrom, objectId, readBody, route, text } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { ACCOUNT_STATUSES } from "@/lib/constants";
import { HttpError, notFound } from "@/lib/errors";
import { hashPassword, passwordSchema } from "@/lib/password";
import { Branch, User } from "@/models";

const input = z
  .strictObject({
    name: text(120),
    phone: text(32),
    status: z.enum(ACCOUNT_STATUSES),
    branchId: objectId,
    password: passwordSchema,
  })
  .partial();

/** Super Admin accounts cannot be changed here, so nobody can lock the last one out. */
export const PATCH = route<{ id: string }>(async (request, params) => {
  await requireRole("SUPER_ADMIN");
  const { password, branchId, ...body } = await readBody(request, input);
  const user = await User.findOne({ _id: idFrom(params, "User"), role: { $ne: "SUPER_ADMIN" } });
  if (!user) throw notFound("User");
  if (branchId) {
    if (!(await Branch.exists({ _id: branchId }))) {
      throw new HttpError(400, "Check the marked fields.", { branchId: "Choose a branch." });
    }
    user.branchId = branchId;
  }
  if (password) user.passwordHash = await hashPassword(password);
  await user.set(body).save();
  return User.findById(user._id).lean();
});
