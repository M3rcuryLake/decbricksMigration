import { aiWorkflowAndRagBuildGuide } from "./ai-workflow-and-rag-build-cost";
import { devAgencyVsFreelancersPodGuide } from "./dev-agency-vs-freelancers-vs-productized-pod";
import { dpdpChecklistGuide } from "./dpdp-checklist";
import { fixedScopeVsTimeAndMaterialsGuide } from "./fixed-scope-vs-time-and-materials";
import { launchMvpFirst100UsersGuide } from "./launch-mvp-and-first-100-users";
import { launchSprintVsFullMvpGuide } from "./launch-sprint-vs-full-mvp";
import { mvpGdprHipaaNis2Guide } from "./mvp-built-for-gdpr-hipaa-nis2";
import { productionReadinessGuide } from "./production-readiness";
import { startupSecurityEvidencePackGuide } from "./startup-security-evidence-pack";
import { vendorLockInChecklistGuide } from "./vendor-lock-in-checklist";
import type { GuideDocument } from "./types";

export const GUIDES: GuideDocument[] = [
  startupSecurityEvidencePackGuide,
  launchSprintVsFullMvpGuide,
  vendorLockInChecklistGuide,
  aiWorkflowAndRagBuildGuide,
  devAgencyVsFreelancersPodGuide,
  fixedScopeVsTimeAndMaterialsGuide,
  launchMvpFirst100UsersGuide,
  mvpGdprHipaaNis2Guide,
  productionReadinessGuide,
  dpdpChecklistGuide,
];

export function getGuideBySlug(slug: string): GuideDocument | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export * from "./types";
