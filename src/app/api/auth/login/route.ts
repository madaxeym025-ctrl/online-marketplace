import { z } from "zod";
import { email, readBody, route } from "@/lib/api";
import { mayAccess } from "@/lib/auth";
import { HttpError } from "@/lib/errors";
import { verifyPassword } from "@/lib/password";
import { clearRateLimit, clientIp, rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { User } from "@/models";

const input = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });

export const POST = route(async (request) => {
  const body = await readBody(request, input);
  await rateLimit(`login-ip:${clientIp(request)}`, 200, 900);
  await rateLimit(`login:${body.email}`, 10, 900);

  const user = await User.findOne({ email: body.email }).select("+passwordHash +sessionVersion").lean();
  // One message for both cases, so that it does not reveal which emails have accounts.
  if (!(await verifyPassword(body.password, user?.passwordHash)) || !user) {
    throw new HttpError(401, "Wrong email or password.");
  }
  if (!(await mayAccess(user))) throw new HttpError(403, "This account is not active.");

  await clearRateLimit(`login:${body.email}`);
  await createSession(String(user._id), user.sessionVersion);
  return { id: user._id, name: user.name, email: user.email, role: user.role, branchId: user.branchId };
});
