import "server-only";
import { cache } from "react";
import { Settings } from "@/models";
import { COMMISSION_BPS, SHIPPING, type ShippingPrices } from "./constants";
import { connectToDatabase } from "./mongodb";

/** What a Super Admin can change. In a page, call it inside <Suspense> and after `connection()`. */
export const getSettings = cache(async (): Promise<{ commissionBps: number; shipping: ShippingPrices }> => {
  await connectToDatabase();
  const saved = await Settings.findById("store").lean();
  const s = saved?.shipping;
  return {
    commissionBps: saved?.commissionBps ?? COMMISSION_BPS,
    shipping: {
      standardCents: s?.standardCents ?? SHIPPING.standardCents,
      expressCents: s?.expressCents ?? SHIPPING.expressCents,
      freightCents: s?.freightCents ?? SHIPPING.freightCents,
      freeStandardFromCents: s?.freeStandardFromCents ?? SHIPPING.freeStandardFromCents,
    },
  };
});
