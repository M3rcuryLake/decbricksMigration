import type { APIRoute } from "astro";
import { GUIDES } from "../data/guides";
import posts from "../data/journal.json";
import { SITE, escapeXml } from "../lib/sitemap";

function latestDate(dates: Array<string | undefined>, fallback: string): string {
  const valid = dates.filter((d): d is string => Boolean(d)).sort();
  return valid.at(-1) ?? fallback;
}

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const sitemaps = [
    { path: "/sitemap-pages.xml", lastmod: today },
    { path: "/sitemap-services.xml", lastmod: today },
    { path: "/sitemap-guides.xml", lastmod: latestDate(GUIDES.map((g) => g.updated), today) },
    { path: "/sitemap-journal.xml", lastmod: latestDate(posts.map((p) => p.date), today) },
  ];

  const items = sitemaps
    .map(
      ({ path, lastmod }) =>
        `  <sitemap>\n    <loc>${escapeXml(`${SITE}${path}`)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n  </sitemap>`,
    )
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
};
