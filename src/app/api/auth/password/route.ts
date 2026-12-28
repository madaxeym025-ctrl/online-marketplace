import { z } from "zod";
import { readBody, route } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { HttpError, notFound } from "@/lib/errors";
import { hashPassword, passwordSchema, verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { User } from "@/models";

const input = z.object({ currentPassword: z.string().min(1).max(200), newPassword: passwordSchema });

/** Signs out every other device. This one gets a new session. */
export const POST = route(async (request) => {
  const actor = await requireRole(...ROLES);
  await rateLimit(`password:${actor.id}`, 10, 900);
  const body = await readBody(request, input);
  const user = await User.findById(actor.id).select("+passwordHash +sessionVersion");
  if (!user) throw notFound("Account");
  if (!(await verifyPassword(body.currentPassword, user.passwordHash))) {
    throw new HttpError(400, "Check the marked fields.", { currentPassword: "This is not your password." });
  }
  user.passwordHash = await hashPassword(body.newPassword);
  await user.save();
  const saved = await User.findById(actor.id).select("+sessionVersion").lean();
  await createSession(String(actor.id), saved!.sessionVersion);
  return { ok: true };
});
