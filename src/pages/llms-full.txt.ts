import type { APIRoute } from "astro";
import { SERVICE_CATEGORIES } from "../data/services";
import { GUIDES } from "../data/guides";
import posts from "../data/journal.json";
import { SITE } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const serviceBlocks = SERVICE_CATEGORIES.map((cat) => {
    const servicesMd = cat.services
      .map((svc) => {
        const deliverables = svc.deliverables
          .map((d) => `  - ${d.title}: ${d.detail} (Artifact: ${d.artifact})`)
          .join("\n");
        return `#### ${svc.title}
URL: ${SITE}/services/${cat.slug}/${svc.slug}
Cadence: ${svc.typicalCadence} | Model: ${svc.engagementModel}
Summary: ${svc.summary}
Stack: ${svc.stack.join(", ")}
Deliverables:
${deliverables}`;
      })
      .join("\n\n");

    return `### ${cat.title} (${SITE}/services/${cat.slug})\n${cat.summary}\n\n${servicesMd}`;
  }).join("\n\n---\n\n");

  const guideBlocks = GUIDES.map(
    (g) => `### ${g.title}
URL: ${SITE}/guides/${g.slug}
Topic: ${g.topic} | Updated: ${g.updated} | Reading time: ${g.readingMinutes} min
Summary: ${g.summary}`,
  ).join("\n\n");

  const journalBlocks = posts
    .map(
      (p) => `### ${p.title}
URL: ${SITE}/journal/${p.slug}
Published: ${p.date} | Author: ${p.author} | Subject: ${p.subject}
Summary: ${p.excerpt}`,
    )
    .join("\n\n");

  const body = `# DecBricks — Full Machine-Readable Knowledge Base

## What Is DecBricks?

DecBricks LLP (Chennai) is a Growth, Strategy, and Development community of 100+ vetted professionals that builds, secures, and grows software products from first MVP to enterprise scale. Every engagement is led by a single Executive Project Manager directing a 2-5 person domain pod (or parallel pods for multi-domain builds), with 100% source code, domain, and cloud ownership transferred upon final payment.

## Offer Tiers Comparison

| Tier | Price Range | Typical Timeline | Revisions | Defect Window | Security & Evidence |
| --- | --- | --- | --- | --- | --- |
| Launch Sprint | $1,200 - $2,000 | 15 days (frozen scope + 24h client feedback SLA) | 2 rounds | 14 days post-handover | Manual QA, Security review, WCAG 2.2 |
| Audit-Ready Build | $5,000+ (custom quote) | 3-6 weeks | 3 rounds | 14 days post-handover | Pre-Delivery Security Verification + 10-Item Compliance Evidence Pack |
| Continuous Ops & Growth Retainer | Monthly retainer | Ongoing monthly cycles | Per monthly deliverables | Ongoing ops | Transparent campaign & attribution reporting (no guaranteed outcomes) |

## Delivery, Revisions, Security & Ownership Policies

- **Written Scope & Exclusions:** Every engagement starts with a signed scope document and explicit Written Exclusions before work begins.
- **Revisions vs. Change Orders:** Revisions cover styling, copy, layout, and minor UX adjustments inside the signed spec (5-business-day client review SLA; delays shift delivery day-for-day). New pages, roles, endpoints, or integrations require a signed Change Order.
- **14-Day Defect Window:** Covers defects against the signed spec starting at final handover (excludes new features, external API breaking changes, or post-handover client edits).
- **Equal Quality Gate:** Both Launch Sprints and Audit-Ready Builds pass manual QA, Security Team review, and WCAG 2.2 checks on daily staging builds.
- **Pre-Delivery Security Verification:** Runs on staging/build environments prior to handover (hardening, scoped RBAC, key rotation checks, dependency/CVE scans). DecBricks does not run ongoing monitoring on client production infrastructure after handover.
- **10-Item Compliance Evidence Pack:** Delivered on Audit-Ready Builds covering data flows, control mapping (DPDP, GDPR, HIPAA, PCI DSS, SOC 2, ISO 27001/27017, NIST 800-53, NIST CSF, CIS, NIS2, CRA as scoped), access model, logging/retention, subprocessors, and dependency/secret-scanning records.
- **Compliance Framing:** Controls are built to, mapped to, and tested against frameworks; formal certification always remains with the client and their accredited external auditor.
- **100% Ownership & Clean Cutoff:** All repos, domains, credentials, and third-party accounts transfer on final payment; internal/contributor access is revoked upon handover confirmation.
- **Pre-Sales Intake:** On-demand mutual NDA first and optional quick strategy brief available before the initial call at hello@decbricks.com or https://cal.com/decbricks-team/meeting.

---

## Services Catalog (5 Categories, 33 Services)

${serviceBlocks}

---

## Engineering & Security Guides

${guideBlocks}

---

## Journal & Field Notes

${journalBlocks}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
