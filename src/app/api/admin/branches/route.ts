import { z } from "zod";
import { email, readBody, route, text } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { ACCOUNT_STATUSES } from "@/lib/constants";
import { Branch } from "@/models";

const input = z.strictObject({
  name: text(120),
  slug: text(120).optional(),
  email,
  phone: text(32).optional(),
  address: text(300).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
});
const slugify = (name: string) =>
  name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const GET = route(async () => {
  await requireRole("SUPER_ADMIN");
  return { items: await Branch.find().sort({ name: 1 }).lean() };
});

export const POST = route(async (request) => {
  await requireRole("SUPER_ADMIN");
  const body = await readBody(request, input);
  return Branch.create({ ...body, slug: body.slug ?? slugify(body.name) });
}, 201);
