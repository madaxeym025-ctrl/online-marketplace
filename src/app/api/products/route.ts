import { z } from "zod";
import { pageQuery, readQuery, route } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { Branch, Product } from "@/models";

const SORTS = {
  newest: { createdAt: -1 },
  "price-low": { retailPriceCents: 1 },
  "price-high": { retailPriceCents: -1 },
  rating: { ratingAverage: -1 },
} as const;

const query = z.object({
  ...pageQuery,
  q: z.string().trim().max(100).optional(),
  category: z.enum(CATEGORIES).optional(),
  sort: z.enum(["newest", "price-low", "price-high", "rating"]).default("newest"),
});

/** The public catalog: products of ACTIVE branches only. */
export const GET = route(async (request) => {
  const { q, category, sort, page, limit } = readQuery(request, query);
  const branches = await Branch.find({ status: "ACTIVE" }).distinct("_id");
  const filter = {
    branchId: { $in: branches },
    ...(category && { category }),
    ...(q && { $text: { $search: q } }),
  };
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ ...SORTS[sort], _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  return { items, total, page, limit };
});
