import { PAYMENT_HOURS, type ShippingPrices } from "./constants";

/** All money is integer US cents. Quantity alone decides the price. */
export interface PriceTier {
  minQty: number;
  unitPriceCents: number;
}

export function priceFor(retailPriceCents: number, tiers: readonly PriceTier[], quantity: number) {
  let tier: PriceTier | null = null;
  for (const t of tiers) if (quantity >= t.minQty) tier = t;
  const unitPriceCents = tier ? tier.unitPriceCents : retailPriceCents;
  return {
    unitPriceCents,
    totalCents: unitPriceCents * quantity,
    pricing: tier ? ("WHOLESALE" as const) : ("RETAIL" as const),
  };
}

/** Returns what is wrong with a price ladder, or null. Tiers run from the MOQ upwards. */
export function tierProblem(retailPriceCents: number, tiers: readonly PriceTier[]): string | null {
  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    const prev = i > 0 ? tiers[i - 1] : null;
    if (tier.minQty < 2) return "Set a minimum order of 2 units or more.";
    if (prev && tier.minQty <= prev.minQty) return `Start tier ${i + 1} above ${prev.minQty} units.`;
    if (tier.unitPriceCents >= (prev ? prev.unitPriceCents : retailPriceCents)) {
      return `Set the price of tier ${i + 1} below the ${prev ? "tier before it" : "retail price"}.`;
    }
  }
  return null;
}

export function shippingFor(
  lines: readonly { pricing: "RETAIL" | "WHOLESALE"; totalCents: number }[],
  speed: "STANDARD" | "EXPRESS",
  prices: ShippingPrices,
) {
  const sum = (pricing: string) =>
    lines.filter((l) => l.pricing === pricing).reduce((total, l) => total + l.totalCents, 0);
  const retail = sum("RETAIL");
  let parcel = 0;
  if (retail > 0) {
    if (speed === "EXPRESS") parcel = prices.expressCents;
    else if (retail < prices.freeStandardFromCents) parcel = prices.standardCents;
  }
  return parcel + (sum("WHOLESALE") > 0 ? prices.freightCents : 0);
}

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";
/** Low Stock means there is not enough left for one wholesale order. */
export const LOW_STOCK_WITHOUT_MOQ = 10;
export function stockStatus(stock: number, moq: number | null): StockStatus {
  if (stock <= 0) return "Out of Stock";
  return stock < (moq ?? LOW_STOCK_WITHOUT_MOQ) ? "Low Stock" : "In Stock";
}

/** The next price break worth pointing out. `cheaper` = more units cost less than this quantity. */
export function nextBreak(
  product: { retailPriceCents: number; tiers: readonly PriceTier[]; stock: number },
  quantity: number,
) {
  const next = product.tiers.find((t) => t.minQty > quantity);
  if (!next || next.minQty > product.stock || quantity < 1) return null;
  const now = priceFor(product.retailPriceCents, product.tiers, quantity).totalCents;
  const thenCents = next.minQty * next.unitPriceCents;
  if (thenCents <= now) return { quantity: next.minQty, cheaper: true, totalCents: thenCents, unitPriceCents: next.unitPriceCents };
  if (quantity * 2 < next.minQty) return null;
  return { quantity: next.minQty, cheaper: false, totalCents: thenCents, unitPriceCents: next.unitPriceCents };
}

export function commissionFor(subtotalCents: number, bps: number) {
  return Math.round((subtotalCents * bps) / 10_000);
}

/** When an unpaid order ends, or null if its method has no limit. */
export function payBy(createdAt: Date, method: string) {
  const hours = method in PAYMENT_HOURS ? PAYMENT_HOURS[method as keyof typeof PAYMENT_HOURS] : null;
  return hours === null ? null : new Date(createdAt.getTime() + hours * 3_600_000);
}
