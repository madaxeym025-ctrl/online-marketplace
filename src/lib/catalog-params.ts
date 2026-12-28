import { CATEGORIES } from "./constants";
import type { PriceTier, StockStatus } from "./pricing";

/** A product as the browser gets it. */
export interface CatalogProduct {
  id: string;
  branchName: string;
  title: string;
  description: string;
  category: string;
  retailPriceCents: number;
  compareAtCents: number | null;
  tiers: PriceTier[];
  moq: number | null;
  stock: number;
  images: { url: string; alt: string }[];
  specs: { label: string; value: string }[];
  badge: "TOP_SELLER" | "FLASH_SALE" | null;
  ratingAverage: number;
  reviewCount: number;
}

export const MOQ_BANDS = [
  { value: "20", label: "Up to 20 units", min: 1, max: 20 },
  { value: "50", label: "21 to 50 units", min: 21, max: 50 },
  { value: "51", label: "Over 50 units", min: 51, max: Number.MAX_SAFE_INTEGER },
] as const;
export const STOCK_STATUSES: StockStatus[] = ["In Stock", "Low Stock", "Out of Stock"];
export const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-low", label: "Price, low to high" },
  { value: "price-high", label: "Price, high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "moq", label: "Lowest minimum order" },
  { value: "save", label: "Biggest bulk saving" },
] as const;

export interface CatalogQuery {
  q: string;
  category: string[];
  moq: string[];
  stock: string[];
  deals: boolean;
  min: number | null;
  max: number | null;
  sort: (typeof SORTS)[number]["value"];
  page: number;
  limit: number;
}

/** Reads the catalog's URL parameters. Anything it does not know is ignored. */
export function parseCatalog(params: URLSearchParams): CatalogQuery {
  const pick = (key: string, allowed: readonly string[]) =>
    [...new Set(params.getAll(key))].filter((v) => allowed.includes(v));
  const whole = (key: string, most: number) => {
    const v = params.get(key);
    return v && /^\d{1,9}$/.test(v) ? Math.min(Number(v), most) : null;
  };
  return {
    q: (params.get("q") ?? "").trim().slice(0, 100),
    category: pick("category", CATEGORIES),
    moq: pick("moq", MOQ_BANDS.map((b) => b.value)),
    stock: pick("stock", STOCK_STATUSES),
    deals: params.get("deals") === "1",
    min: whole("min", 1_000_000),
    max: whole("max", 1_000_000),
    sort: SORTS.find((s) => s.value === params.get("sort"))?.value ?? "newest",
    page: whole("page", 10_000) || 1,
    limit: Math.min(whole("limit", 100) || 12, 100),
  };
}
