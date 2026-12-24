import { SITE } from "./sitemap";

export type SchemaNode = Record<string, unknown>;

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;

export function buildOrganizationSchema(): SchemaNode {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: "DecBricks",
    legalName: "Decbricks LLP",
    url: SITE,
    logo: `${SITE}/og-default.jpg`,
    image: `${SITE}/og-default.jpg`,
    email: "hello@decbricks.com",
    description:
      "A Growth, Strategy, and Development community of 100+ vetted professionals delivering Audit-Ready Product Builds, Launch Sprints, AI Automation, Design, and Growth.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chennai",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: "hello@decbricks.com",
      url: `${SITE}/contact`,
      availableLanguage: ["English"],
    },
    knowsAbout: [
      "Web and Software Engineering",
      "MVP Development",
      "Mobile App Development",
      "AI Workflow Automation",
      "RAG Systems",
      "Brand and Product Design",
      "Technical SEO and GEO",
      "WCAG 2.2 Accessibility",
      "SOC 2 and ISO 27001 Readiness",
      "DPDP, GDPR, and HIPAA Readiness",
    ],
  };
}

export function buildWebSiteSchema(): SchemaNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE,
    name: "DecBricks",
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): SchemaNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE}${item.path === "/" ? "/" : item.path}`,
    })),
  };
}

export function buildFaqSchema(items: FaqEntry[]): SchemaNode {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOfferCatalogSchema(
  name: string,
  items: Array<{ name: string; description: string; path: string }>,
): SchemaNode {
  return {
    "@type": "OfferCatalog",
    name,
    provider: { "@id": ORG_ID },
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: item.name,
        description: item.description,
        url: `${SITE}${item.path}`,
        provider: { "@id": ORG_ID },
      },
    })),
  };
}

export function buildArticleSchema(opts: {
  type: "BlogPosting" | "TechArticle";
  headline: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
  authorName: string;
}): SchemaNode {
  const url = `${SITE}${opts.path}`;
  return {
    "@type": opts.type,
    headline: opts.headline,
    description: opts.description,
    image: `${SITE}/og-default.jpg`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    url,
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
    ...(opts.dateModified || opts.datePublished
      ? { dateModified: opts.dateModified || opts.datePublished }
      : {}),
    author: {
      "@type": "Person",
      name: opts.authorName,
    },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function wrapSchemaGraph(nodes: SchemaNode[]): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
