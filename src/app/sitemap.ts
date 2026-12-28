import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { productLinks } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const link = (path: string) => new URL(path, siteUrl()).href;
  return [
    ...["/", "/products", "/about", "/contact", "/logos"].map((path) => ({ url: link(path) })),
    ...(await productLinks()).map((p) => ({ url: link(`/products/${p.id}`), lastModified: p.updatedAt })),
  ];
}
