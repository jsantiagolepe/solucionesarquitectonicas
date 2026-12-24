import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";
import { getCasas } from "@/lib/api";
import { abs } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const casas = await getCasas();
  const now = new Date();
  return [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/casas`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/privacidad`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/terminos`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE.url}/borrar-cuenta`, changeFrequency: "yearly", priority: 0.1 },
    ...casas.map((c) => ({
      url: `${SITE.url}/casas/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: c.st === "sold" ? 0.4 : 0.8,
      images: c.images.map(abs),
    })),
  ];
}
