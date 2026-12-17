import type { ServiceCategory } from "./types";

const STANDARD_PHASES = [
  {
    step: "01",
    title: "Scoped discovery",
    detail: "Written architecture brief, data flow map, and acceptance criteria before code starts.",
  },
  {
    step: "02",
    title: "Foundation and QA setup",
    detail: "Repository, environments, access control, and automated test baseline in your cloud accounts.",
  },
  {
    step: "03",
    title: "Weekly working builds",
    detail: "Demoable staging releases every week with code review and in-house QA verification.",
  },
  {
    step: "04",
    title: "Clean handover",
    detail: "Production deploy, runbooks, rollback notes, and full ownership of source and infrastructure.",
  },
];

export const WEB_ENGINEERING: ServiceCategory = {
  slug: "web-and-software-engineering",
  index: "01",
  code: "ENG-01",
  title: "Web and software engineering",
  shortTitle: "Web & software",
  tagline: "Production web sites, SaaS products, booking systems, and legacy rescues",
  summary:
    "From fast marketing sites to multi-tenant web applications and stalled codebase rescues, engineered with in-house QA and security mapped into the architecture.",
  spotlightHighlights: [
    {
      title: "Architecture before sprint one",
      detail:
        "Every build begins with a written scope, data boundaries, and an effective surface review so you do not inherit silent technical debt after launch.",
      meta: "In-house PMO + QA",
    },
    {
      title: "Your repositories, your cloud",
      detail:
        "Source code, domains, CI pipelines, and cloud accounts stay in your name from day one with zero proprietary lock-in.",
      meta: "100% client ownership",
    },
    {
      title: "Built for speed and maintainability",
      detail:
        "Static-first Astro sites for marketing velocity and typed TypeScript backends for application workloads.",
      meta: "Astro, Next.js, Node, Postgres",
    },
  ],
  phases: STANDARD_PHASES,
  services: [
    {
      slug: "custom-website-development",
      categorySlug: "web-and-software-engineering",
      code: "S1-WEB",
      title: "Custom website development",
      shortTitle: "Custom websites",
      tagline: "Fast, static-first marketing sites built on Astro and Next.js",
      summary:
        "We design and engineer custom marketing websites that load quickly, stay easy for your team to edit, and ship without bloated page builders or fragile plugins.",
      stages: ["mvp", "scale", "growth"],
      engagementModel: "Fixed-scope build",
      typicalCadence: "3 to 5 weeks",
      stack: ["Astro", "Next.js", "TypeScript", "Tailwind CSS", "Vercel", "Cloudflare"],
      deliverables: [
        {
          index: "01",
          title: "Componentized page architecture",
          detail: "Reusable layout primitives, semantic HTML landmarks, and clean responsive breakpoints from 360px upward.",
          artifact: "Typed component library",
        },
        {
          index: "02",
          title: "Performance and asset pipeline",
          detail: "Optimized WebP/AVIF imagery, preloaded fonts, and minimal client JavaScript to protect Core Web Vitals.",
          artifact: "Lighthouse & CWV audit",
        },
        {
          index: "03",
          title: "CMS or structured content setup",
          detail: "Git-backed content collections or headless CMS schemas so non-engineers can publish safely.",
          artifact: "Editorial schema + docs",
        },
        {
          index: "04",
          title: "Technical SEO and analytics hooks",
          detail: "Canonical tags, OpenGraph metadata, XML sitemaps, and clean event wiring ready for launch.",
          artifact: "Launch QA checklist",
        },
      ],
      fits: [
        "Startups replacing a generic template with a bespoke product site",
        "Teams migrating off slow WordPress or Webflow builds to Astro or Next.js",
        "Companies launching multi-page service or product catalogs",
      ],
      notAFit: [
        "One-day landing page templates with no design or copy review",
        "Sites that require maintaining legacy PHP plugin ecosystems",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "Should we choose Astro or Next.js for a marketing site?",
          answer:
            "Astro is our default for content and marketing sites because it ships near-zero client JavaScript. We pick Next.js when the marketing site shares complex authenticated React flows with an existing app.",
        },
        {
          question: "Can our team edit copy and pages without a developer?",
          answer:
            "Yes. We wire either structured content files with preview links or a lightweight headless CMS matched to your editorial workflow.",
        },
        {
          question: "Do we own the code and hosting after launch?",
          answer:
            "Completely. The repository, Vercel or Cloudflare account, and domain stay under your organization from the first commit.",
        },
      ],
      relatedSlugs: [
        "website-redesign",
        "technical-seo-and-geo",
        "online-booking-and-scheduling",
      ],
    },
    {
      slug: "web-application-development",
      categorySlug: "web-and-software-engineering",
      code: "WEB-APP",
      title: "Web application development",
      shortTitle: "Web applications",
      tagline: "SaaS products, customer portals, and internal operational dashboards",
      summary:
        "Full-stack web applications built with clear domain models, role-based access control, and testable APIs so your product scales past early adopters without rewrites.",
      stages: ["mvp", "scale"],
      engagementModel: "Phased milestone or squad",
      typicalCadence: "6 to 12 weeks",
      stack: ["TypeScript", "Next.js", "React", "Node.js", "PostgreSQL", "Prisma"],
      deliverables: [
        {
          index: "01",
          title: "Domain schema and API contract",
          detail: "Normalized relational schema, migration history, and typed API endpoints with strict input validation.",
          artifact: "ERD + OpenAPI / TS types",
        },
        {
          index: "02",
          title: "Role-based access and session hardening",
          detail: "Tenant isolation, least-privilege permissions, audit logging, and secure session handling via vetted auth providers.",
          artifact: "Access control matrix",
        },
        {
          index: "03",
          title: "Production frontend and state flows",
          detail: "Accessible tables, forms, optimistic updates, error boundaries, and empty states for every workflow.",
          artifact: "Tested web app build",
        },
        {
          index: "04",
          title: "CI/CD, observability, and runbooks",
          detail: "Automated checks, error tracking, structured logs, and deployment rollback documentation.",
          artifact: "Ops & handover guide",
        },
      ],
      fits: [
        "B2B SaaS teams building customer-facing portals or core product workflows",
        "Operations teams replacing fragile spreadsheets with an internal web platform",
        "Funded startups graduating from a no-code prototype to production software",
      ],
      notAFit: [
        "Core identity providers or regulated payments rail infrastructure",
        "Safety-critical control systems requiring formal hardware certification",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "How do you handle authentication and security?",
          answer:
            "We integrate proven identity providers rather than rolling custom cryptography, map tenant isolation into the database layer, and run an in-house QA and effective-surface review before release.",
        },
        {
          question: "Can you work alongside our internal engineers?",
          answer:
            "Yes. We work inside your GitHub or GitLab repo, follow your PR review standards, and hand over clean documentation so your team owns every module.",
        },
        {
          question: "How are milestones structured?",
          answer:
            "Work is broken into signed-off phases with weekly staging demos so scope and budget stay visible throughout the build.",
        },
      ],
      relatedSlugs: [
        "mvp-development",
        "api-and-third-party-integrations",
        "ui-ux-design",
      ],
    },
    {
      slug: "online-booking-and-scheduling",
      categorySlug: "web-and-software-engineering",
      code: "S2-BOOK",
      title: "Online booking and scheduling",
      shortTitle: "Online booking",
      tagline: "Timezone-safe booking flows for clinics, salons, and local businesses",
      summary:
        "Replace phone tag and double-booked calendars with a branded online booking system wired to staff availability, intake questions, reminders, and payment deposits.",
      stages: ["mvp", "growth"],
      engagementModel: "Fixed-scope build",
      typicalCadence: "2 to 4 weeks",
      stack: ["Astro", "Cal.com API", "Stripe", "TypeScript", "Twilio / Resend", "Webhooks"],
      deliverables: [
        {
          index: "01",
          title: "Service catalog and availability rules",
          detail: "Multi-staff calendars, buffer times, lead-time limits, and timezone-safe slot generation.",
          artifact: "Booking rule config",
        },
        {
          index: "02",
          title: "Branded booking and intake UI",
          detail: "Mobile-first flow embedded directly on your domain so visitors book without jarring redirects.",
          artifact: "Embedded booking flow",
        },
        {
          index: "03",
          title: "Confirmations, reminders, and rescheduling",
          detail: "Automated email/SMS confirmations, calendar invites, and self-serve cancel or reschedule links.",
          artifact: "Notification templates",
        },
        {
          index: "04",
          title: "CRM and deposit sync",
          detail: "Optional Stripe deposit collection and webhook sync into your CRM or practice management tool.",
          artifact: "Webhook & CRM bridge",
        },
      ],
      fits: [
        "Clinics, dental practices, studios, and salons losing bookings to missed calls",
        "Multi-location service businesses needing staff-level routing",
        "Consultancies pairing qualification forms with calendar booking",
      ],
      notAFit: [
        "Hospital-wide EHR/EMR clinical record replacements",
        "High-frequency ticketing systems for stadium-scale events",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "Do we have to use a specific calendar tool?",
          answer:
            "We commonly build on Cal.com or Google/Microsoft Calendar APIs depending on your staff setup, keeping your existing calendars synced in real time.",
        },
        {
          question: "Can we collect deposits or cancellation fees?",
          answer:
            "Yes. We connect your Stripe account directly so deposits and policies run cleanly through your own merchant account.",
        },
        {
          question: "Will it work smoothly on phones?",
          answer:
            "Yes. Most local bookings happen on mobile, so the slot picker and intake fields are designed thumb-first from 360px up.",
        },
      ],
      relatedSlugs: [
        "custom-website-development",
        "crm-and-lead-nurture-setup",
        "api-and-third-party-integrations",
      ],
    },
    {
      slug: "mvp-development",
      categorySlug: "web-and-software-engineering",
      code: "MVP-01",
      title: "MVP development",
      shortTitle: "MVP development",
      tagline: "Rapid, fixed-scope v1 product builds ready for real paying users",
      summary:
        "Turn a validated product idea into a live, secure v1 application in weeks. We cut non-essential scope, build the load-bearing core properly, and hand over a codebase your team can grow.",
      stages: ["mvp"],
      engagementModel: "Fixed-scope v1 sprint",
      typicalCadence: "4 to 8 weeks",
      stack: ["TypeScript", "Next.js", "Astro", "Supabase / Postgres", "Stripe", "Vercel"],
      deliverables: [
        {
          index: "01",
          title: "Cut-to-core v1 specification",
          detail: "Feature triage separating must-have launch flows from post-launch backlog so budget stays protected.",
          artifact: "Signed v1 scope doc",
        },
        {
          index: "02",
          title: "Working production application",
          detail: "Core user journeys, authentication, database, billing hooks, and admin controls deployed live.",
          artifact: "Production deployment",
        },
        {
          index: "03",
          title: "QA and security baseline",
          detail: "In-house QA pass covering happy paths, edge cases, access rules, and basic threat checks.",
          artifact: "QA sign-off report",
        },
        {
          index: "04",
          title: "Launch assets and handover",
          detail: "Clean README, environment setup guide, and optional coordination with our growth circles.",
          artifact: "Repo + handover pack",
        },
      ],
      fits: [
        "Founders preparing for first paying customers or a seed demo",
        "Operators validating a new product line inside an existing business",
        "Teams that want fixed-scope predictability instead of open-ended hourly billing",
      ],
      notAFit: [
        "Exploratory R&D with no defined user problem or target buyer",
        "Throwaway clickable demos that never need real data (see Interactive prototyping)",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "How do you keep an MVP from turning into a six-month build?",
          answer:
            "We spend the first week locking a tight acceptance spec with explicit out-of-scope items, then ship weekly staging builds against that contract.",
        },
        {
          question: "Can we keep building on the MVP after launch?",
          answer:
            "Yes. We write typed, maintainable code in your repo so either our active development squad or your future in-house hires can extend it without a rewrite.",
        },
        {
          question: "Do you help with design and launch marketing too?",
          answer:
            "Yes. Our product design and growth circles can run on the same calendar as engineering so your site and launch setup ship alongside the product.",
        },
      ],
      relatedSlugs: [
        "interactive-prototyping",
        "web-application-development",
        "go-to-market-launch-support",
      ],
    },
    {
      slug: "ecommerce-and-checkout-builds",
      categorySlug: "web-and-software-engineering",
      code: "ECOM-01",
      title: "Ecommerce and checkout builds",
      shortTitle: "Ecommerce & checkout",
      tagline: "Fast storefronts, custom payment flows, and subscription billing",
      summary:
        "Build storefronts and checkout flows engineered for clarity and speed — whether headless Shopify, Stripe subscription billing, or custom B2B ordering portals.",
      stages: ["mvp", "scale", "growth"],
      engagementModel: "Fixed-scope build",
      typicalCadence: "4 to 8 weeks",
      stack: ["Shopify Storefront API", "Stripe", "Astro", "Next.js", "TypeScript", "Webhooks"],
      deliverables: [
        {
          index: "01",
          title: "Storefront and catalog UI",
          detail: "Fast product listing, variant selection, filtering, and mobile cart drawer with zero layout shift.",
          artifact: "Custom storefront",
        },
        {
          index: "02",
          title: "Checkout and subscription wiring",
          detail: "Stripe Checkout, Customer Portal, or Shopify checkout integration with idempotent webhook handlers.",
          artifact: "Payment & webhook layer",
        },
        {
          index: "03",
          title: "Order, tax, and inventory sync",
          detail: "Reliable syncing with fulfillment, invoicing, or ERP tools with failure alerts and retry logs.",
          artifact: "Fulfillment integration",
        },
        {
          index: "04",
          title: "Conversion and analytics telemetry",
          detail: "Clean product view, add-to-cart, and purchase events wired to your analytics stack.",
          artifact: "Tracking verification",
        },
      ],
      fits: [
        "D2C brands outgrowing slow theme templates",
        "SaaS or membership businesses needing clean Stripe subscription and upgrade flows",
        "B2B distributors building self-serve wholesale ordering portals",
      ],
      notAFit: [
        "Building a custom payment processor or card-vaulting PCI Level 1 infrastructure from scratch",
        "Drop-shipping stores looking for a same-day prebuilt theme",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "Do you store raw credit card numbers?",
          answer:
            "Never. All card collection runs through tokenized Stripe or Shopify hosted components so PCI scope stays minimal.",
        },
        {
          question: "Can you migrate our existing product catalog and URLs?",
          answer:
            "Yes. We map 301 redirects and structured product schema so existing search rankings carry over cleanly.",
        },
        {
          question: "How do you prevent duplicate charges or missed orders?",
          answer:
            "We enforce idempotency keys, signed webhook verification, and dead-letter logging on every payment event.",
        },
      ],
      relatedSlugs: [
        "conversion-rate-optimization",
        "api-and-third-party-integrations",
        "analytics-and-attribution-setup",
      ],
    },
    {
      slug: "legacy-code-rescue-and-refactoring",
      categorySlug: "web-and-software-engineering",
      code: "RESCUE-01",
      title: "Legacy code rescue and refactoring",
      shortTitle: "Legacy code rescue",
      tagline: "Stabilize stalled, buggy, or AI-generated codebases without halting your business",
      summary:
        "When a prototype or aging app breaks under real traffic, we audit the load-bearing paths, fix security and reliability defects, and refactor incrementally while keeping users online.",
      stages: ["rescue", "scale"],
      engagementModel: "Audit + phased rescue",
      typicalCadence: "2 to 6 weeks",
      stack: ["TypeScript", "Node.js", "React", "Next.js", "PostgreSQL", "Playwright"],
      deliverables: [
        {
          index: "01",
          title: "Codebase and surface audit",
          detail: "Prioritized teardown of auth flaws, slow queries, broken state, and fragile dependencies.",
          artifact: "Ranked remediation plan",
        },
        {
          index: "02",
          title: "Safety net and regression tests",
          detail: "End-to-end and API tests covering critical revenue and auth flows before refactoring begins.",
          artifact: "Automated test suite",
        },
        {
          index: "03",
          title: "Targeted structural refactoring",
          detail: "Incremental replacement of bottleneck modules, N+1 queries, and brittle third-party glue.",
          artifact: "Cleaned production PRs",
        },
        {
          index: "04",
          title: "Stability and deploy runbook",
          detail: "Repeatable CI checks, monitoring alerts, and rollback steps so future releases stay boring.",
          artifact: "Release & ops runbook",
        },
      ],
      fits: [
        "Founders with an AI-built or agency-built prototype that breaks in production",
        "Teams facing slow pages, recurring regressions, or failed vendor security checks",
        "Businesses needing a clean takeover after a previous developer left",
      ],
      notAFit: [
        "Teams expecting a full rewrite in 48 hours without an audit phase",
        "Closed-source proprietary binaries where source code is unavailable",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "Will you recommend a full rewrite?",
          answer:
            "Only if the underlying data or auth model is unsalvageable. Usually keeping the working UI while rebuilding the load-bearing backend paths is faster and safer.",
        },
        {
          question: "Can you rescue an app generated with AI tools?",
          answer:
            "Yes. We regularly audit auth, row-level security, API validation, and state bugs in AI-scaffolded prototypes and harden them for paying customers.",
        },
        {
          question: "How fast can we see what is actually broken?",
          answer:
            "Our initial codebase and effective-surface audit typically finishes in 5 to 7 business days with a ranked fix list.",
        },
      ],
      relatedSlugs: [
        "web-application-development",
        "ux-and-usability-audits",
        "app-maintenance-and-upgrades",
      ],
    },
    {
      slug: "api-and-third-party-integrations",
      categorySlug: "web-and-software-engineering",
      code: "API-01",
      title: "API and third-party integrations",
      shortTitle: "API integrations",
      tagline: "Reliable sync between your app, CRM, ERP, Stripe, Cal, and webhooks",
      summary:
        "Connect the tools your business already runs on with typed APIs, idempotent webhook consumers, rate-limit handling, and clear failure visibility instead of fragile manual exports.",
      stages: ["scale", "rescue"],
      engagementModel: "Fixed-scope integration",
      typicalCadence: "2 to 5 weeks",
      stack: ["TypeScript", "Node.js", "REST / GraphQL", "Webhooks", "Queues", "Stripe / HubSpot"],
      deliverables: [
        {
          index: "01",
          title: "Data mapping and contract spec",
          detail: "Field-level source-of-truth rules, conflict handling, and rate-limit budgets across every connected system.",
          artifact: "Integration spec doc",
        },
        {
          index: "02",
          title: "Resilient sync and webhook service",
          detail: "Signature verification, retries with backoff, and idempotency guards to prevent duplicate records.",
          artifact: "Production sync service",
        },
        {
          index: "03",
          title: "Dead-letter alerts and audit log",
          detail: "Clear logging and alerting when an upstream vendor API changes or rejects a payload.",
          artifact: "Monitoring & alert hooks",
        },
        {
          index: "04",
          title: "API documentation and credential handover",
          detail: "Scoped API keys stored in your secret manager plus step-by-step replay instructions.",
          artifact: "Ops & replay runbook",
        },
      ],
      fits: [
        "Teams manually copying data between Stripe, HubSpot, Slack, Cal, or an ERP",
        "SaaS products exposing partner webhooks or public REST APIs",
        "Ops teams replacing brittle Zapier chains that fail silently at volume",
      ],
      notAFit: [
        "Reverse-engineering private APIs against a vendor's terms of service",
        "Scraping gated platforms behind anti-bot protections",
      ],
      phases: STANDARD_PHASES,
      faqs: [
        {
          question: "When should we build a custom integration instead of using Zapier or Make?",
          answer:
            "Once sync volume, data sensitivity, error recovery, or per-task pricing becomes painful, a small typed service with retries and audit logs is cheaper and far more reliable.",
        },
        {
          question: "What happens if a third-party API goes down?",
          answer:
            "Payloads queue safely with exponential backoff and land in a dead-letter log with an alert so no customer order or lead is silently dropped.",
        },
        {
          question: "Can you integrate with legacy internal ERPs?",
          answer:
            "Yes, as long as the ERP exposes a documented REST, SOAP, database, or secure file-drop interface.",
        },
      ],
      relatedSlugs: [
        "crm-and-ops-automation",
        "web-application-development",
        "ecommerce-and-checkout-builds",
      ],
    },
  ],
};
