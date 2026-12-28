import { z } from "zod";
import { email, readBody, route, text } from "@/lib/api";
import { hashPassword, passwordSchema } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { User } from "@/models";

const input = z.object({ name: text(120), email, password: passwordSchema, phone: text(32).optional() });

/** Always creates a CUSTOMER. Staff accounts are made by a Super Admin. */
export const POST = route(async (request) => {
  await rateLimit(`register:${clientIp(request)}`, 50, 3600);
  const { password, ...profile } = await readBody(request, input);
  const user = await User.create({ ...profile, role: "CUSTOMER", passwordHash: await hashPassword(password) });
  await createSession(user.id, user.sessionVersion);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}, 201);
