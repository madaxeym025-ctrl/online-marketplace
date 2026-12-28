import { idFrom, readBody, route } from "@/lib/api";
import { branchScope, requireRole } from "@/lib/auth";
import { notFound } from "@/lib/errors";
import { productInput } from "@/lib/product-input";
import { Product } from "@/models";

type Id = { id: string };

export const PATCH = route<Id>(async (request, params) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  const body = await readBody(request, productInput.partial());
  const product = await Product.findOne({ _id: idFrom(params, "Product"), ...branchScope(actor) });
  if (!product) throw notFound("Product");
  return product.set(body).save();
});

export const DELETE = route<Id>(async (_request, params) => {
  const actor = await requireRole("SUPER_ADMIN", "SUB_ADMIN");
  const result = await Product.deleteOne({ _id: idFrom(params, "Product"), ...branchScope(actor) });
  if (!result.deletedCount) throw notFound("Product");
  return { ok: true };
});
