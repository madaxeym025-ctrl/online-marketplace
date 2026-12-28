import { COMMISSION_BPS, SHIPPING } from "./constants";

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
) {
  const sum = (pricing: string) =>
    lines.filter((l) => l.pricing === pricing).reduce((total, l) => total + l.totalCents, 0);
  const retail = sum("RETAIL");
  let parcel = 0;
  if (retail > 0) {
    if (speed === "EXPRESS") parcel = SHIPPING.expressCents;
    else if (retail < SHIPPING.freeStandardFromCents) parcel = SHIPPING.standardCents;
  }
  return parcel + (sum("WHOLESALE") > 0 ? SHIPPING.freightCents : 0);
}

export function commissionFor(subtotalCents: number, bps: number = COMMISSION_BPS) {
  return Math.round((subtotalCents * bps) / 10_000);
}
