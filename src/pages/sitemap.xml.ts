import type { APIRoute } from "astro";
import { SITE } from "../lib/sitemap";

const SUB_SITEMAPS = [
  "/sitemap-pages.xml",
  "/sitemap-services.xml",
  "/sitemap-guides.xml",
  "/sitemap-journal.xml",
];

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const items = SUB_SITEMAPS.map(
    (path) => `  <sitemap><loc>${SITE}${path}</loc><lastmod>${today}</lastmod></sitemap>`,
  ).join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
};
