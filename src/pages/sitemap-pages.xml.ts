import type { APIRoute } from "astro";
import { renderUrlSet } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  return renderUrlSet([
    { path: "/", lastmod: today, changefreq: "weekly", priority: "1.0" },
    { path: "/services", lastmod: today, changefreq: "weekly", priority: "0.9" },
    { path: "/how-we-work", lastmod: today, changefreq: "monthly", priority: "0.9" },
    { path: "/about", lastmod: today, changefreq: "monthly", priority: "0.8" },
    { path: "/community", lastmod: today, changefreq: "monthly", priority: "0.8" },
    { path: "/contact", lastmod: today, changefreq: "monthly", priority: "0.8" },
    { path: "/privacy", lastmod: today, changefreq: "yearly", priority: "0.3" },
    { path: "/terms", lastmod: today, changefreq: "yearly", priority: "0.3" },
  ]);
};
