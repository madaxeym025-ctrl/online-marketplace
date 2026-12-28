import { z } from "zod";
import { email, objectId, pageQuery, readBody, readQuery, route, text } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { ACCOUNT_STATUSES, ROLES } from "@/lib/constants";
import { HttpError } from "@/lib/errors";
import { hashPassword, passwordSchema } from "@/lib/password";
import { Branch, User } from "@/models";

const query = z.object({
  ...pageQuery,
  role: z.enum(ROLES).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
  branchId: objectId.optional(),
});
const input = z.strictObject({
  name: text(120),
  email,
  phone: text(32).optional(),
  branchId: objectId,
  password: passwordSchema,
});

export const GET = route(async (request) => {
  await requireRole("SUPER_ADMIN");
  const { page, limit, ...rest } = readQuery(request, query);
  const filter = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined));
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  return { items, total, page, limit };
});

/** Creates a SUB_ADMIN for one branch. */
export const POST = route(async (request) => {
  await requireRole("SUPER_ADMIN");
  const { password, ...body } = await readBody(request, input);
  if (!(await Branch.exists({ _id: body.branchId }))) {
    throw new HttpError(400, "Check the marked fields.", { branchId: "Choose a branch." });
  }
  const user = await User.create({ ...body, role: "SUB_ADMIN", passwordHash: await hashPassword(password) });
  return User.findById(user._id).lean();
}, 201);
