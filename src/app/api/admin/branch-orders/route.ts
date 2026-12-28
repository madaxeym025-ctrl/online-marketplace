import { z } from "zod";
import { objectId, pageQuery, readBody, readQuery, route, wholeNumber } from "@/lib/api";
import { branchScope, requireRole } from "@/lib/auth";
import { BRANCH_ORDER_STATUSES } from "@/lib/constants";
import { HttpError } from "@/lib/errors";
import { BranchOrder, Product } from "@/models";

const query = z.object({
  ...pageQuery,
  status: z.enum(BRANCH_ORDER_STATUSES).optional(),
  branchId: objectId.optional(),
});
const input = z.strictObject({
  items: z.array(z.strictObject({ productId: objectId, quantity: wholeNumber(1) })).min(1).max(100),
  note: z.string().trim().max(1000).optional(),
});

export const GET = route(async (request) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  const { page, limit, status, branchId } = readQuery(request, query);
  const filter = { ...(status && { status }), ...(branchId && { branchId }), ...branchScope(actor) };
  const [items, total] = await Promise.all([
    BranchOrder.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    BranchOrder.countDocuments(filter),
  ]);
  return { items, total, page, limit };
});

/** A branch asks the Super Admin to restock its own products. */
export const POST = route(async (request) => {
  const actor = await requireRole("SUB_ADMIN");
  const { items, note } = await readBody(request, input);
  const products = await Product.find({ _id: { $in: items.map((i) => i.productId) }, branchId: actor.branchId })
    .select("title")
    .lean();
  const lines = items.map((item, i) => {
    const product = products.find((p) => p._id.equals(item.productId));
    if (!product) throw new HttpError(400, "Check the marked fields.", { [`items.${i}`]: "Choose one of your products." });
    return { ...item, title: product.title };
  });
  return BranchOrder.create({ branchId: actor.branchId, requestedBy: actor.id, items: lines, note });
}, 201);
