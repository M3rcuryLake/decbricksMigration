export type StageId = "mvp" | "scale" | "rescue" | "growth";

export interface StageDefinition {
  id: StageId;
  index: string;
  label: string;
  headline: string;
  summary: string;
  pillarSlugs: string[];
  recommendedPaths: Array<{
    categorySlug: string;
    serviceSlug: string;
    note: string;
  }>;
}

export interface ServiceDeliverable {
  index: string;
  title: string;
  detail: string;
  artifact: string;
}

export interface ServicePhase {
  step: string;
  title: string;
  detail: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  slug: string;
  categorySlug: string;
  code: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  stages: StageId[];
  engagementModel: string;
  typicalCadence: string;
  stack: string[];
  deliverables: ServiceDeliverable[];
  fits: string[];
  notAFit: string[];
  phases: ServicePhase[];
  faqs: ServiceFaq[];
  relatedSlugs: string[];
  framingNote?: string;
}

export interface ServiceCategory {
  slug: string;
  index: string;
  code: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  framingNote?: string;
  spotlightHighlights: Array<{
    title: string;
    detail: string;
    meta: string;
  }>;
  phases: ServicePhase[];
  services: ServiceItem[];
}
