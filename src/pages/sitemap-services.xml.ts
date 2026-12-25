import type { APIRoute } from "astro";
import { SERVICE_CATEGORIES } from "../data/services";
import { DEFAULT_OG_IMAGE, renderUrlSet } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const entries = SERVICE_CATEGORIES.flatMap((category) => [
    {
      path: `/services/${category.slug}`,
      lastmod: today,
      changefreq: "weekly" as const,
      priority: "0.85",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: `${category.title} | DecBricks`,
          caption: category.tagline,
        },
      ],
    },
    ...category.services.map((service) => ({
      path: `/services/${category.slug}/${service.slug}`,
      lastmod: today,
      changefreq: "monthly" as const,
      priority: "0.8",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: `${service.title} | DecBricks`,
          caption: service.tagline,
        },
      ],
    })),
  ]);

  return renderUrlSet(entries);
};
