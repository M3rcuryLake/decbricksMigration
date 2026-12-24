import type { APIRoute } from "astro";
import { SERVICE_CATEGORIES } from "../data/services";
import { renderUrlSet } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const entries = SERVICE_CATEGORIES.flatMap((category) => [
    {
      path: `/services/${category.slug}`,
      lastmod: today,
      changefreq: "weekly" as const,
      priority: "0.85",
    },
    ...category.services.map((service) => ({
      path: `/services/${category.slug}/${service.slug}`,
      lastmod: today,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
  ]);

  return renderUrlSet(entries);
};
