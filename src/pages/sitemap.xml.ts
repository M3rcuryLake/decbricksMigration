import type { APIRoute } from "astro";
import posts from "../data/journal.json";
import { SERVICE_CATEGORIES } from "../data/services";
import { GUIDES } from "../data/guides";

const SITE = "https://decbricks.com";
const STATIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/community",
  "/how-we-work",
  "/privacy",
  "/terms",
  "/services",
];

export const GET: APIRoute = () => {
  const paths = [
    ...STATIC_PATHS,
    ...SERVICE_CATEGORIES.flatMap((category) => [
      `/services/${category.slug}`,
      ...category.services.map(
        (service) => `/services/${category.slug}/${service.slug}`,
      ),
    ]),
    ...posts.map((post) => `/journal/${post.slug}`),
    ...GUIDES.map((guide) => `/guides/${guide.slug}`),
  ];

  const urls = paths
    .map((path) => `  <url><loc>${SITE}${path === "/" ? "/" : path}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
};
