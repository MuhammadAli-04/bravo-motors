import type { MetadataRoute } from "next";
import { repo } from "@/lib/data";
import { absoluteUrl } from "@/lib/format";
import { siteConfig } from "@/site.config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cars = await repo.listCars();
  const pages = ["/", "/cars", "/sold", "/sell", ...(siteConfig.finance.enabled ? ["/finance"] : []), "/visit", "/contact", "/privacy", "/terms"].map((p) => ({ url: absoluteUrl(p), changeFrequency: "daily" as const, priority: p === "/" ? 1 : 0.7 }));
  return [...pages, ...cars.map((c) => ({ url: absoluteUrl(`/cars/${c.slug}`), lastModified: c.updated_at, priority: c.status === "sold" ? 0.3 : 0.8 }))];
}
