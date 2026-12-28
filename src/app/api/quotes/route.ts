import { z } from "zod";
import { email, objectId, readBody, route, wholeNumber } from "@/lib/api";
import { notFound } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { Branch, Product, QuoteRequest } from "@/models";

const input = z.strictObject({
  productId: objectId,
  quantity: wholeNumber(1),
  targetUnitPriceCents: wholeNumber(1).nullable().optional(),
  email,
  note: z.string().trim().max(5000).optional(),
});

/** Goes to the Super Admin inbox, not to the selling branch. */
export const POST = route(async (request) => {
  await rateLimit(`quote:${clientIp(request)}`, 10, 3600);
  const body = await readBody(request, input);
  const product = await Product.findById(body.productId).select("title branchId").lean();
  if (!product || !(await Branch.exists({ _id: product.branchId, status: "ACTIVE" }))) throw notFound("Product");
  await QuoteRequest.create({ ...body, productTitle: product.title });
  return { ok: true };
}, 201);
