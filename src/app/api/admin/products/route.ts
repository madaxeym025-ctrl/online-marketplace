import { z } from "zod";
import { objectId, pageQuery, readBody, readQuery, route } from "@/lib/api";
import { branchScope, requireRole } from "@/lib/auth";
import { CATEGORIES } from "@/lib/constants";
import { HttpError } from "@/lib/errors";
import { productInput } from "@/lib/product-input";
import { Branch, Product } from "@/models";

const query = z.object({ ...pageQuery, category: z.enum(CATEGORIES).optional(), branchId: objectId.optional() });

export const GET = route(async (request) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  const { page, limit, category, branchId } = readQuery(request, query);
  const filter = { ...(category && { category }), ...(branchId && { branchId }), ...branchScope(actor) };
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return { items, total, page, limit };
});

/** A SUB_ADMIN always adds to their own branch. A SUPER_ADMIN names the branch. */
export const POST = route(async (request) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  if (actor.role === "SUB_ADMIN") {
    return Product.create({ ...(await readBody(request, productInput)), branchId: actor.branchId });
  }
  const body = await readBody(request, productInput.extend({ branchId: objectId }));
  if (!(await Branch.exists({ _id: body.branchId }))) {
    throw new HttpError(400, "Check the marked fields.", { branchId: "Choose a branch." });
  }
  return Product.create(body);
}, 201);
