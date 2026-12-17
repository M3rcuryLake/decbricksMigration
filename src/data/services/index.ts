import { WEB_ENGINEERING } from "./web-engineering";
import { MOBILE_APPS } from "./mobile-apps";
import { AI_AUTOMATION } from "./ai-automation";
import { BRAND_DESIGN } from "./brand-design";
import { GROWTH_ACQUISITION } from "./growth-acquisition";
import type { ServiceCategory, ServiceItem, StageDefinition } from "./types";

export type {
  ServiceCategory,
  ServiceDeliverable,
  ServiceFaq,
  ServiceItem,
  ServicePhase,
  StageDefinition,
  StageId,
} from "./types";

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  WEB_ENGINEERING,
  MOBILE_APPS,
  AI_AUTOMATION,
  BRAND_DESIGN,
  GROWTH_ACQUISITION,
];

export const ALL_SERVICES: ServiceItem[] = SERVICE_CATEGORIES.flatMap(
  (category) => category.services,
);

export const STAGES: StageDefinition[] = [
  {
    id: "mvp",
    index: "01",
    label: "0 to 1 first MVP",
    headline: "Ship a scoped v1 product ready for first paying users",
    summary:
      "Cut non-essential scope, validate core flows, and launch web or mobile software with clean code and launch assets on one calendar.",
    pillarSlugs: [
      "web-and-software-engineering",
      "mobile-app-development",
      "brand-and-product-design",
    ],
    recommendedPaths: [
      {
        categorySlug: "web-and-software-engineering",
        serviceSlug: "mvp-development",
        note: "Fixed-scope v1 web build",
      },
      {
        categorySlug: "mobile-app-development",
        serviceSlug: "mobile-mvp-development",
        note: "iOS & Android v1 launch",
      },
      {
        categorySlug: "brand-and-product-design",
        serviceSlug: "interactive-prototyping",
        note: "Validate flows before code",
      },
      {
        categorySlug: "growth-and-customer-acquisition",
        serviceSlug: "go-to-market-launch-support",
        note: "Launch page & channel setup",
      },
    ],
  },
  {
    id: "scale",
    index: "02",
    label: "Active scale",
    headline: "Add senior product, mobile, AI, and design capacity without drift",
    summary:
      "Dedicated squads from our 100+ community shipping production features, internal knowledge search, and shared design systems with in-house PMO and QA.",
    pillarSlugs: [
      "web-and-software-engineering",
      "mobile-app-development",
      "ai-and-workflow-automation",
      "brand-and-product-design",
    ],
    recommendedPaths: [
      {
        categorySlug: "web-and-software-engineering",
        serviceSlug: "web-application-development",
        note: "SaaS portals & dashboards",
      },
      {
        categorySlug: "ai-and-workflow-automation",
        serviceSlug: "rag-and-knowledge-base-systems",
        note: "Cited internal doc search",
      },
      {
        categorySlug: "brand-and-product-design",
        serviceSlug: "design-systems-and-components",
        note: "Unified Figma + code kit",
      },
      {
        categorySlug: "web-and-software-engineering",
        serviceSlug: "api-and-third-party-integrations",
        note: "Resilient CRM, ERP & Stripe sync",
      },
    ],
  },
  {
    id: "rescue",
    index: "03",
    label: "Rescue and refactor",
    headline: "Stabilize stalled codebases, aging apps, and high-friction UX",
    summary:
      "Audit the load-bearing paths, add automated regression checks, and fix security, performance, or usability defects without halting live users.",
    pillarSlugs: [
      "web-and-software-engineering",
      "mobile-app-development",
      "brand-and-product-design",
    ],
    recommendedPaths: [
      {
        categorySlug: "web-and-software-engineering",
        serviceSlug: "legacy-code-rescue-and-refactoring",
        note: "Audit & stabilize production code",
      },
      {
        categorySlug: "mobile-app-development",
        serviceSlug: "app-maintenance-and-upgrades",
        note: "OS updates & store compliance",
      },
      {
        categorySlug: "brand-and-product-design",
        serviceSlug: "ux-and-usability-audits",
        note: "Friction teardown & redlines",
      },
      {
        categorySlug: "brand-and-product-design",
        serviceSlug: "website-redesign",
        note: "Modernize site & messaging",
      },
    ],
  },
  {
    id: "growth",
    index: "04",
    label: "Distribution and ops",
    headline: "Clean acquisition infrastructure, automation, and readable attribution",
    summary:
      "Connect booking flows, CRM pipelines, technical SEO, paid channels, and workflow automation inside your own accounts — zero ROI gimmicks.",
    pillarSlugs: [
      "growth-and-customer-acquisition",
      "ai-and-workflow-automation",
      "web-and-software-engineering",
    ],
    recommendedPaths: [
      {
        categorySlug: "growth-and-customer-acquisition",
        serviceSlug: "technical-seo-and-geo",
        note: "Schema, speed & llms.txt",
      },
      {
        categorySlug: "growth-and-customer-acquisition",
        serviceSlug: "paid-ad-campaigns",
        note: "Google, Meta & LinkedIn setup",
      },
      {
        categorySlug: "ai-and-workflow-automation",
        serviceSlug: "ai-workflow-automation",
        note: "n8n, Make & internal ops",
      },
      {
        categorySlug: "growth-and-customer-acquisition",
        serviceSlug: "analytics-and-attribution-setup",
        note: "GA4, server-side & UTM bridge",
      },
    ],
  },
];

export function getCategoryBySlug(slug: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((cat) => cat.slug === slug);
}

export function getServiceBySlugs(
  categorySlug: string,
  serviceSlug: string,
): { category: ServiceCategory; service: ServiceItem } | undefined {
  const category = getCategoryBySlug(categorySlug);
  if (!category) return undefined;
  const service = category.services.find((item) => item.slug === serviceSlug);
  if (!service) return undefined;
  return { category, service };
}

export function getServiceBySlug(
  serviceSlug: string,
): { category: ServiceCategory; service: ServiceItem } | undefined {
  for (const category of SERVICE_CATEGORIES) {
    const service = category.services.find((item) => item.slug === serviceSlug);
    if (service) return { category, service };
  }
  return undefined;
}

export function getRelatedServices(
  service: ServiceItem,
): Array<{ category: ServiceCategory; service: ServiceItem }> {
  return service.relatedSlugs
    .map((slug) => getServiceBySlug(slug))
    .filter(
      (entry): entry is { category: ServiceCategory; service: ServiceItem } =>
        Boolean(entry),
    );
}

export interface SearchIndexItem {
  type: "category" | "service";
  title: string;
  subtitle: string;
  categoryTitle: string;
  href: string;
  code: string;
  meta: string;
  highlights: string[];
  keywords: string;
}

export function buildServiceSearchIndex(): SearchIndexItem[] {
  const items: SearchIndexItem[] = [];
  for (const cat of SERVICE_CATEGORIES) {
    items.push({
      type: "category",
      title: cat.title,
      subtitle: cat.tagline,
      categoryTitle: "Practice area",
      href: `/services/${cat.slug}`,
      code: cat.code,
      meta: `${cat.services.length} services`,
      highlights: cat.services.slice(0, 3).map((s) => s.shortTitle),
      keywords: `${cat.title} ${cat.shortTitle} ${cat.code} ${cat.tagline} ${cat.slug}`.toLowerCase(),
    });
    for (const svc of cat.services) {
      items.push({
        type: "service",
        title: svc.title,
        subtitle: svc.tagline,
        categoryTitle: cat.shortTitle,
        href: `/services/${cat.slug}/${svc.slug}`,
        code: svc.code,
        meta: `${svc.typicalCadence} · ${svc.deliverables.length} deliverables`,
        highlights: svc.stack.slice(0, 4),
        keywords: `${svc.title} ${svc.shortTitle} ${svc.code} ${svc.tagline} ${cat.title} ${cat.shortTitle} ${svc.stack.join(" ")} ${svc.stages.join(" ")}`.toLowerCase(),
      });
    }
  }
  return items;
}
