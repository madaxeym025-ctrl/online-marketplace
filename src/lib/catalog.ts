import "server-only";
import type { PipelineStage, Types } from "mongoose";
import { connection } from "next/server";
import { cache } from "react";
import { Branch, Product } from "@/models";
import { MOQ_BANDS, STOCK_STATUSES, type CatalogProduct, type CatalogQuery } from "./catalog-params";
import { CATEGORIES } from "./constants";
import { connectToDatabase } from "./mongodb";
import { expireOrdersLater } from "./order-expiry";
import { LOW_STOCK_WITHOUT_MOQ } from "./pricing";

type Match = Record<string, unknown>;

/** The ACTIVE branches. Only their products are for sale. */
const activeBranches = cache(async () => {
  await connection();
  expireOrdersLater();
  await connectToDatabase();
  const branches = await Branch.find({ status: "ACTIVE" }).select("name").lean();
  return {
    names: new Map(branches.map((b) => [String(b._id), b.name])),
    filter: { branchId: { $in: branches.map((b) => b._id) } },
  };
});

type Row = Omit<CatalogProduct, "id" | "branchName"> & { _id: Types.ObjectId; branchId: Types.ObjectId };

/** Copies field by field, so that a new database field is never published by accident. */
const toProduct = (p: Row, branches: Map<string, string>): CatalogProduct => ({
  id: String(p._id),
  branchName: branches.get(String(p.branchId)) ?? "",
  title: p.title,
  description: p.description ?? "",
  category: p.category,
  retailPriceCents: p.retailPriceCents,
  compareAtCents: p.compareAtCents ?? null,
  tiers: (p.tiers ?? []).map((t) => ({ minQty: t.minQty, unitPriceCents: t.unitPriceCents })),
  moq: p.moq ?? null,
  stock: p.stock,
  images: (p.images ?? []).map((i) => ({ url: i.url, alt: i.alt || p.title })),
  specs: (p.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
  badge: p.badge ?? null,
  ratingAverage: p.ratingAverage ?? 0,
  reviewCount: p.reviewCount ?? 0,
});

async function run(match: Match, stages: PipelineStage[]) {
  const { filter, names } = await activeBranches();
  const rows = await Product.aggregate<Row>([{ $match: { ...match, ...filter } }, ...stages]);
  return rows.map((r) => toProduct(r, names));
}

const DEAL: Match = { compareAtCents: { $gt: 0 } }; // The model keeps it above the retail price.
const enough = { $ifNull: ["$moq", LOW_STOCK_WITHOUT_MOQ] };
export const STOCK_MATCH: Record<string, Match> = {
  "In Stock": { stock: { $gt: 0 }, $expr: { $gte: ["$stock", enough] } },
  "Low Stock": { stock: { $gt: 0 }, $expr: { $lt: ["$stock", enough] } },
  "Out of Stock": { stock: { $lte: 0 } },
};
const moqMatch = (value: string): Match => {
  const band = MOQ_BANDS.find((b) => b.value === value)!;
  return { moq: { $gte: band.min, $lte: band.max } };
};

/** One condition per filter group, so that counts can leave their own group out. */
function conditions(query: CatalogQuery) {
  const any = (list: Match[]) => (list.length ? { $or: list } : null);
  const price = { ...(query.min !== null && { $gte: query.min * 100 }), ...(query.max !== null && { $lte: query.max * 100 }) };
  return {
    q: query.q ? { $text: { $search: query.q } } : null,
    category: query.category.length ? { category: { $in: query.category } } : null,
    moq: any(query.moq.map(moqMatch)),
    stock: any(query.stock.map((s) => STOCK_MATCH[s])),
    deals: query.deals ? DEAL : null,
    price: Object.keys(price).length ? { retailPriceCents: price } : null,
  };
}

const SAVING = {
  $subtract: [1, { $divide: [{ $ifNull: [{ $first: "$tiers.unitPriceCents" }, "$retailPriceCents"] }, "$retailPriceCents"] }],
};
const SORT_STAGE: Record<CatalogQuery["sort"], Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  "price-low": { retailPriceCents: 1 },
  "price-high": { retailPriceCents: -1 },
  rating: { ratingAverage: -1 },
  moq: { sortMoq: 1 },
  save: { saving: -1 },
};

export async function searchCatalog(query: CatalogQuery) {
  const { filter: base } = await activeBranches();
  const groups = conditions(query);
  const without = (skip?: string) =>
    Object.entries(groups).filter(([k, v]) => v && k !== skip).map(([, v]) => v as Match);
  const all = (list: Match[]) => (list.length ? { $and: list } : {});
  const count = (group: string, extra: Match) =>
    Product.countDocuments({ ...base, ...all([...without(group), extra]) });

  const [items, total, category, moq, stock, deals, dearest] = await Promise.all([
    run(all(without()), [
      { $addFields: { sortMoq: { $ifNull: ["$moq", Number.MAX_SAFE_INTEGER] }, saving: SAVING } },
      { $sort: { ...SORT_STAGE[query.sort], _id: -1 } },
      { $skip: (query.page - 1) * query.limit },
      { $limit: query.limit },
    ]),
    Product.countDocuments({ ...base, ...all(without()) }),
    Promise.all(CATEGORIES.map((c) => count("category", { category: c }))),
    Promise.all(MOQ_BANDS.map((b) => count("moq", moqMatch(b.value)))),
    Promise.all(STOCK_STATUSES.map((s) => count("stock", STOCK_MATCH[s]))),
    count("deals", DEAL),
    Product.findOne(base).sort({ retailPriceCents: -1 }).select("retailPriceCents").lean(),
  ]);
  return {
    items,
    total,
    page: query.page,
    limit: query.limit,
    facets: {
      category: CATEGORIES.map((c, i) => ({ value: c as string, label: c as string, count: category[i] })),
      moq: MOQ_BANDS.map((b, i) => ({ value: b.value as string, label: b.label as string, count: moq[i] })),
      stock: STOCK_STATUSES.map((s, i) => ({ value: s as string, label: s as string, count: stock[i] })),
      deals: [{ value: "1", label: "Flash Deals", count: deals }],
      maxPrice: Math.ceil((dearest?.retailPriceCents ?? 0) / 100),
    },
  };
}
export type Facets = Awaited<ReturnType<typeof searchCatalog>>["facets"];

/** Products by id, for the cart. Ones that are not for sale are left out. */
export async function productsByIds(ids: Types.ObjectId[]) {
  return run({ _id: { $in: ids } }, []);
}

export const getProduct = cache(async (id: string) => {
  if (!/^[0-9a-f]{24}$/i.test(id)) return null;
  const { filter, names } = await activeBranches();
  const row = await Product.findOne({ _id: id, ...filter }).lean();
  return row ? toProduct(row as unknown as Row, names) : null;
});

export async function relatedProducts(product: CatalogProduct) {
  const same = await run({ category: product.category }, [{ $sort: { createdAt: -1 } }, { $limit: 5 }]);
  return same.filter((p) => p.id !== product.id).slice(0, 4);
}

export const homeCatalog = cache(async () => {
  const bulk = { "tiers.0": { $exists: true }, $expr: { $gte: ["$stock", "$moq"] } };
  const { filter: base } = await activeBranches();
  const [deals, lots, popular, counts] = await Promise.all([
    run({ ...DEAL, stock: { $gt: 0 } }, [{ $sort: { createdAt: -1 } }, { $limit: 4 }]),
    run(bulk, [{ $addFields: { saving: SAVING } }, { $sort: { saving: -1, _id: 1 } }, { $limit: 4 }]),
    run({}, [{ $sort: { reviewCount: -1, _id: 1 } }, { $limit: 8 }]),
    Promise.all(CATEGORIES.map((c) => Product.countDocuments({ ...base, category: c }))),
  ]);
  return { deals, lots, popular, categories: CATEGORIES.map((name, i) => ({ name, count: counts[i] })) };
});

/** For the sitemap, which may hold 50,000 links. */
export async function productLinks() {
  const { filter } = await activeBranches();
  const rows = await Product.find(filter).sort({ _id: -1 }).limit(45_000).select("updatedAt").lean();
  return rows.map((p) => ({ id: String(p._id), updatedAt: p.updatedAt }));
}
