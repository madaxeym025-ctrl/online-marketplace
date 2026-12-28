import { idFrom, route } from "@/lib/api";
import { notFound } from "@/lib/errors";
import { Branch, Product } from "@/models";

export const GET = route<{ id: string }>(async (_request, params) => {
  const product = await Product.findById(idFrom(params, "Product")).lean();
  const branch = product && (await Branch.findOne({ _id: product.branchId, status: "ACTIVE" }).select("name slug").lean());
  if (!branch) throw notFound("Product");
  return { ...product, branch };
});
