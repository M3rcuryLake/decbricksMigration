import type { APIRoute } from "astro";
import { SERVICE_CATEGORIES } from "../data/services";
import { GUIDES } from "../data/guides";
import posts from "../data/journal.json";
import { SITE } from "../lib/sitemap";

export const GET: APIRoute = () => {
  const serviceSections = SERVICE_CATEGORIES.map((cat) => {
    const items = cat.services
      .map(
        (svc) =>
          `- [${svc.title}](${SITE}/services/${cat.slug}/${svc.slug}): ${svc.tagline} (${svc.typicalCadence})`,
      )
      .join("\n");
    return `### ${cat.title}\n- [Category Overview](${SITE}/services/${cat.slug}): ${cat.tagline}\n${items}`;
  }).join("\n\n");

  const guideLines = GUIDES.map(
    (g) => `- [${g.title}](${SITE}/guides/${g.slug}): ${g.summary}`,
  ).join("\n");

  const journalLines = posts
    .map((p) => `- [${p.title}](${SITE}/journal/${p.slug}): ${p.excerpt}`)
    .join("\n");

  const body = `# DecBricks

> DecBricks LLP (Chennai) is a Growth, Strategy, and Development community of 100+ vetted professionals delivering Audit-Ready Product Builds, Launch Sprints, AI Automation, Brand/Product Design, and Growth & Acquisition. Every client works with one Executive Project Manager leading a 2-5 person domain pod (or parallel pods for multi-domain builds), with 100% source code, domain, and account ownership transferred on final payment.

- **Launch Sprint ($1,200 - $2,000):** Strictly fixed scope frozen before Day 1. Delivered in 15 days when scope stays frozen and feedback meets the 24-hour SLA. Includes 2 revision rounds, manual QA, security review, WCAG 2.2 checks, and a 14-day defect-fixing window.
- **Audit-Ready Build ($5,000+):** Custom-quoted (typically 3-6 weeks). Includes 3 revision rounds, a 14-day defect-fixing window, Pre-Delivery Security Verification, and the 10-Item Compliance Evidence Pack.
- **Continuous Ops & Growth Retainer:** Monthly deliverables and statistical campaign reporting across SEO/GEO, paid ads, cold email, and CRO (no guaranteed leads, revenue, rankings, traffic, or ROAS).
- **Compliance Boundary:** DecBricks builds controls mapped to SOC 2, ISO 27001, DPDP, GDPR, HIPAA, and NIS2 and delivers documentation; formal certification stays with the client and their accredited external auditor.
- **Contact & Booking:** hello@decbricks.com | https://cal.com/decbricks-team/meeting | On-demand mutual NDA & quick strategy brief available before discovery.

## Machine-Readable Docs

- [Full Knowledge Base](${SITE}/llms-full.txt): Complete service deliverables, offer comparisons, guide takeaways, and delivery policies.
- [FAQ Corpus](${SITE}/llms-faq.txt): Direct Q&A answers across pricing, scope, security, ownership, and services.
- [XML Sitemap Index](${SITE}/sitemap.xml): Segmented sitemaps for pages, services, guides, and journal articles.

## Core Pages

- [Home](${SITE}/): Overview, hero AI assistant, service showcase, field notes, and FAQ.
- [All Services](${SITE}/services): Full catalog across 5 categories and 33 services.
- [How We Work](${SITE}/how-we-work): Pod structure, written exclusions, QA/security gate, and handover workflow.
- [About](${SITE}/about): DecBricks LLP background, leadership, and delivery standards.
- [Community](${SITE}/community): Vetted 100+ contributor roster across engineering, design, QA, and growth.
- [Contact & Booking](${SITE}/contact): Direct inquiry form, NDA requests, and 15-minute scope call scheduler.

## Services

${serviceSections}

## Engineering & Security Guides

${guideLines}

## Journal & Field Notes

${journalLines}

## Legal & Policies

- [Privacy Policy](${SITE}/privacy): Data handling, DPDP alignment, and retention rules.
- [Terms and Conditions](${SITE}/terms): Engagement terms, ownership transfer, and revision/defect governance.
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
