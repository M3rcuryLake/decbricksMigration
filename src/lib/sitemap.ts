export const SITE = "https://decbricks.com";
export const DEFAULT_OG_IMAGE = `${SITE}/og-default.jpg`;

export interface SitemapImage {
  loc: string;
  title?: string;
  caption?: string;
}

export interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
  images?: SitemapImage[];
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderImageTags(image: SitemapImage): string {
  const loc = image.loc.startsWith("http") ? image.loc : `${SITE}${image.loc}`;
  const lines = [`      <image:loc>${escapeXml(loc)}</image:loc>`];
  if (image.title) lines.push(`      <image:title>${escapeXml(image.title)}</image:title>`);
  if (image.caption) lines.push(`      <image:caption>${escapeXml(image.caption)}</image:caption>`);
  return `    <image:image>\n${lines.join("\n")}\n    </image:image>`;
}

export function renderUrlSet(entries: SitemapEntry[]): Response {
  const urls = entries
    .map(({ path, lastmod, changefreq, priority, images }) => {
      const loc = `${SITE}${path === "/" ? "/" : path}`;
      const lines = [`    <loc>${escapeXml(loc)}</loc>`];
      if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
      if (changefreq) lines.push(`    <changefreq>${changefreq}</changefreq>`);
      if (priority) lines.push(`    <priority>${priority}</priority>`);
      if (images?.length) {
        for (const image of images) {
          lines.push(renderImageTags(image));
        }
      }
      return `  <url>\n${lines.join("\n")}\n  </url>`;
    })
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
}
