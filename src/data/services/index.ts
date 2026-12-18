import { WEB_ENGINEERING } from "./web-engineering";
import { MOBILE_APPS } from "./mobile-apps";
import { AI_AUTOMATION } from "./ai-automation";
import { BRAND_DESIGN } from "./brand-design";
import { GROWTH_ACQUISITION } from "./growth-acquisition";
import type { ServiceCategory, ServiceItem } from "./types";

export type {
  ServiceCategory,
  ServiceDeliverable,
  ServiceFaq,
  ServiceItem,
  ServicePhase,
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
