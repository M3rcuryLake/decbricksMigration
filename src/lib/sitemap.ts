export const SITE = "https://decbricks.com";

export interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function renderUrlSet(entries: SitemapEntry[]): Response {
  const urls = entries
    .map(({ path, lastmod, changefreq, priority }) => {
      const loc = `${SITE}${path === "/" ? "/" : path}`;
      const tags = [`<loc>${escapeXml(loc)}</loc>`];
      if (lastmod) tags.push(`<lastmod>${escapeXml(lastmod)}</lastmod>`);
      if (changefreq) tags.push(`<changefreq>${changefreq}</changefreq>`);
      if (priority) tags.push(`<priority>${priority}</priority>`);
      return `  <url>${tags.join("")}</url>`;
    })
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
}
