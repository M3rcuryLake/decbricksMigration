import type { APIRoute } from "astro";
import { DEFAULT_OG_IMAGE, renderUrlSet } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  return renderUrlSet([
    {
      path: "/",
      lastmod: today,
      changefreq: "weekly",
      priority: "1.0",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: "DecBricks | Audit-Ready Product Builds, AI Automation & Growth",
          caption: "Small pods of 2 to 5 vetted people led by one Executive PM.",
        },
      ],
    },
    {
      path: "/services",
      lastmod: today,
      changefreq: "weekly",
      priority: "0.9",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: "Services | DecBricks",
          caption: "Engineering, mobile apps, AI automation, design, and growth sprints.",
        },
      ],
    },
    {
      path: "/how-we-work",
      lastmod: today,
      changefreq: "monthly",
      priority: "0.9",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: "How We Work | DecBricks",
          caption: "Fixed-scope sprints, daily QA, security checks, and full handover.",
        },
      ],
    },
    {
      path: "/about",
      lastmod: today,
      changefreq: "monthly",
      priority: "0.8",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: "About DecBricks",
          caption: "Build, secure, and grow your product with one pod.",
        },
      ],
    },
    {
      path: "/community",
      lastmod: today,
      changefreq: "monthly",
      priority: "0.8",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: "Community | DecBricks",
          caption: "Vetted developers, designers, and growth specialists in remote pods.",
        },
      ],
    },
    {
      path: "/contact",
      lastmod: today,
      changefreq: "monthly",
      priority: "0.8",
      images: [
        {
          loc: DEFAULT_OG_IMAGE,
          title: "Contact | DecBricks",
          caption: "Book a 15-minute discovery call or request a mutual NDA.",
        },
      ],
    },
    { path: "/privacy", lastmod: today, changefreq: "yearly", priority: "0.3" },
    { path: "/terms", lastmod: today, changefreq: "yearly", priority: "0.3" },
  ]);
};
