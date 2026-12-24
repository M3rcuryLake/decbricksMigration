import type { APIRoute } from "astro";
import { GUIDES } from "../data/guides";
import { renderUrlSet } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  return renderUrlSet(
    GUIDES.map((guide) => ({
      path: `/guides/${guide.slug}`,
      lastmod: today,
      changefreq: "monthly" as const,
      priority: "0.85",
    })),
  );
};
