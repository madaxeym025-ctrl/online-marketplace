import { z } from "zod";
import { objectId, route } from "@/lib/api";
import { productsByIds, searchCatalog } from "@/lib/catalog";
import { parseCatalog } from "@/lib/catalog-params";

/** The public catalog: products of ACTIVE branches only. `?ids=a,b` returns just those, for the cart. */
export const GET = route(async (request) => {
  const ids = request.nextUrl.searchParams.get("ids");
  if (ids !== null) {
    return { items: await productsByIds(z.array(objectId).max(100).parse(ids.split(",").filter(Boolean))) };
  }
  return searchCatalog(parseCatalog(request.nextUrl.searchParams));
});
