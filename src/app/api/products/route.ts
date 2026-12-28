import { z } from "zod";
import { objectId, route } from "@/lib/api";
import { productsByIds, searchCatalog } from "@/lib/catalog";
import { parseCatalog } from "@/lib/catalog-params";
import { getSettings } from "@/lib/settings";

/** The public catalog: products of ACTIVE branches only. `?ids=a,b` returns just those and the shipping prices, for the cart. */
export const GET = route(async (request) => {
  const ids = request.nextUrl.searchParams.get("ids");
  if (ids !== null) {
    const list = z.array(objectId).max(100).parse(ids.split(",").filter(Boolean));
    const [items, { shipping }] = await Promise.all([productsByIds(list), getSettings()]);
    return { items, shipping };
  }
  return searchCatalog(parseCatalog(request.nextUrl.searchParams));
});
