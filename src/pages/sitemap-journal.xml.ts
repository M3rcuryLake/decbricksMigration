import type { APIRoute } from "astro";
import posts from "../data/journal.json";
import { renderUrlSet } from "../lib/sitemap";

export const GET: APIRoute = () =>
  renderUrlSet(
    posts.map((post) => ({
      path: `/journal/${post.slug}`,
      lastmod: post.date || undefined,
      changefreq: "monthly" as const,
      priority: "0.75",
    })),
  );
