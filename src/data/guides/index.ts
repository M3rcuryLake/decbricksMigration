import { dpdpChecklistGuide } from "./dpdp-checklist";
import { productionReadinessGuide } from "./production-readiness";
import type { GuideDocument } from "./types";

export const GUIDES: GuideDocument[] = [
  productionReadinessGuide,
  dpdpChecklistGuide,
];

export function getGuideBySlug(slug: string): GuideDocument | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export * from "./types";
