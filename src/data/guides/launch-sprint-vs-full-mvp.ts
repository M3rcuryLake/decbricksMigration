import type { GuideDocument } from "./types";

export const launchSprintVsFullMvpGuide: GuideDocument = {
  slug: "15-day-launch-sprint-vs-full-mvp-cost",
  code: "G-04",
  title: "15-day sprint vs full MVP",
  summary:
    "A 15-day frozen-scope Launch Sprint ships a focused website, booking flow, rush MVP, or small AI workflow with manual QA and compliance assessments, while a 3 to 6 week Audit-Ready Build delivers a full SaaS product, mobile app, or RAG system with a dedicated pod and a 10-item compliance evidence pack.",
  topic: "Delivery scoping",
  updated: "2026-12-23",
  readingMinutes: 8,
  author: "Ankit Mukherjee",
  authorRole: "Engineering Lead",
  schematic: {
    caption: "Five scoping gates that separate a 15-day frozen-scope sprint from a 3 to 6 week Audit-Ready Build",
    nodes: [
      {
        chapterId: "sprint-vs-build-matrix",
        index: "01",
        label: "Track comparison",
        output: "Side-by-side timeline, team, and deliverable matrix",
      },
      {
        chapterId: "launch-sprint-scope",
        index: "02",
        label: "15-day frozen scope",
        output: "Eligible sprint builds, QA, WCAG 2.2, and compliance assessments",
      },
      {
        chapterId: "audit-ready-build-scope",
        index: "03",
        label: "Audit-Ready Build",
        output: "Dedicated 2 to 5 person pod, daily staging, and 10-item evidence pack",
      },
      {
        chapterId: "written-exclusions",
        index: "04",
        label: "Written exclusions",
        output: "Out-of-scope boundaries and change-order template",
      },
      {
        chapterId: "scope-freeze-readiness",
        index: "05",
        label: "Day 1 readiness",
        output: "Scope Freeze Readiness Checklist and kickoff call path",
      },
    ],
  },
  chapters: [
    {
      id: "sprint-vs-build-matrix",
      number: "01",
      title: "Choose the track that matches your engineering surface area",
      lead: "Scope width, verification depth, and team structure decide whether a product fits in 15 days or needs 3 to 6 weeks",
      marginNote: {
        label: "Primary decision rule",
        text: "Pick the 15-day Launch Sprint only when every screen, endpoint, and acceptance check can be frozen before Day 1.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Most missed launch dates start with a mismatched engagement track. Teams try to compress a multi-role SaaS application into a two-week sprint, or they schedule a six-week build for a marketing site and booking funnel that could have shipped in 15 days.",
            "Compare both tracks by delivery mechanics, review cadence, and security documentation before assigning a launch date.",
          ],
        },
        {
          type: "matrix",
          leftTitle: "15-Day Launch Sprint (Frozen Scope)",
          rightTitle: "3 to 6 Week Audit-Ready Build",
          rows: [
            {
              left: "15 calendar days on a strictly frozen scope signed before kickoff",
              right: "3 to 6 weeks across planned milestone drops with daily staging builds",
            },
            {
              left: "Focused execution team aligned to a single written specification",
              right: "Dedicated 2 to 5 person pod with an Executive PM and Project Lead",
            },
            {
              left: "Custom websites, online booking flows, focused rush MVPs, small AI workflows, targeted growth setups",
              right: "Full SaaS products, mobile apps, AI agents and RAG systems, product plus GTM launches",
            },
            {
              left: "Manual QA, security review, Compliance Assessments, and WCAG 2.2 accessibility check",
              right: "Pre-Delivery Security Verification plus a 10-item Compliance Evidence Pack mapped to audit controls",
            },
            {
              left: "2 revision rounds tied to the signed specification",
              right: "3 revision rounds across staging milestones",
            },
            {
              left: "14-day defect fix window against the signed spec after handover",
              right: "14-day defect fix window plus 100% source, infrastructure, and asset handover on final payment",
            },
          ],
        },
      ],
    },
    {
      id: "launch-sprint-scope",
      number: "02",
      title: "What fits inside a 15-day frozen-scope Launch Sprint",
      lead: "A 15-day Launch Sprint works because the specification is frozen before the first commit",
      marginNote: {
        label: "Frozen scope defined",
        text: "Frozen scope means page count, user flows, third-party integrations, and copy inputs are signed off prior to Day 1 so engineering runs without mid-sprint re-architecture.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Speed in a 15-day Launch Sprint comes from removing open-ended discovery during build days. Every deliverable is bounded to a single core user journey with clear inputs, outputs, and acceptance criteria.",
            "Every frozen-scope sprint still ships with structured verification. You receive manual QA across target breakpoints, a security review of auth and input surfaces, Compliance Assessments covering baseline privacy and security posture, and a WCAG 2.2 check before launch.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "Custom websites",
                detail:
                  "High-speed marketing, product, or documentation sites built to a locked wireframe, brand system, and content map.",
              },
              {
                lead: "Online booking flows",
                detail:
                  "Calendar availability, intake forms, confirmation emails, and single-provider checkout or scheduling integrations.",
              },
              {
                lead: "Focused rush MVPs",
                detail:
                  "Single-workflow web applications designed to validate one core loop with early users or investors on a fixed deadline.",
              },
              {
                lead: "Small AI workflows",
                detail:
                  "Scoped prompt pipelines, document extractors, or structured assistant endpoints with rate limits and server-side key handling.",
              },
              {
                lead: "Targeted growth setups",
                detail:
                  "Landing funnels, event instrumentation, lead routing webhooks, and conversion experiments scoped to one campaign objective.",
              },
            ],
          },
        },
        {
          type: "prose",
          paragraphs: [
            "Revision and warranty rules stay explicit. Each 15-day frozen-scope Launch Sprint includes 2 revision rounds within the agreed specification and a 14-day defect fix window covering any behavior that deviates from the signed spec.",
          ],
        },
      ],
    },
    {
      id: "audit-ready-build-scope",
      number: "03",
      title: "What requires a 3 to 6 week Audit-Ready Build",
      lead: "Multi-tenant products, mobile apps, and enterprise buyer reviews demand a dedicated pod and documented verification",
      marginNote: {
        label: "Audit boundary",
        text: "Engineering teams build controls and collect technical evidence. Formal certification always stays with the client and their external auditor.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "When a launch involves multiple user roles, persistent state across services, or enterprise procurement questionnaires, a 15-day frozen-scope sprint creates unacceptable architectural shortcuts. The 3 to 6 week Audit-Ready Build assigns a dedicated 2 to 5 person pod led by an Executive PM and a Project Lead.",
            "Daily staging deployments keep stakeholders inside real working software rather than static slide decks. Every sprint boundary runs through Pre-Delivery Security Verification and compiles a 10-item Compliance Evidence Pack containing architecture diagrams, access control matrices, dependency manifests, test logs, and runbooks.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "Full SaaS products",
                detail:
                  "Multi-tenant workspaces, role-based access control, audit logs, transactional notifications, and admin tooling built to production standards.",
              },
              {
                lead: "Mobile apps",
                detail:
                  "Cross-platform or native mobile applications with offline state handling, push notifications, API backends, and store submission readiness.",
              },
              {
                lead: "AI agents and RAG systems",
                detail:
                  "Document ingestion pipelines, permission-aware retrieval, evaluation harnesses, citation checks, and tool-call guardrails.",
              },
              {
                lead: "Product plus GTM launches",
                detail:
                  "Coordinated application build, public marketing site, analytics telemetry, and onboarding flows engineered to ship together.",
              },
            ],
          },
        },
        {
          type: "prose",
          paragraphs: [
            "Audit-Ready Builds include 3 structured revision rounds, a 14-day defect fix window against the signed specification, and 100% handover of repositories, cloud configurations, design files, and documentation upon final payment.",
            "Controls and artifacts are built to and mapped to your target security frameworks, tested before release, and documented as evidence for audit readiness. Formal certification stays with the client and their external auditor.",
          ],
        },
      ],
    },
    {
      id: "written-exclusions",
      number: "04",
      title: "Written exclusions that protect a frozen-scope sprint",
      lead: "Explicit exclusions prevent schedule drift and keep both teams aligned on what belongs in Phase 2",
      marginNote: {
        label: "Change control",
        text: "New ideas discovered during a sprint are logged in a backlog rather than silently absorbed into the 15-day build window.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Every frozen-scope Launch Sprint includes a written exclusions list in the kickoff statement of work. Listing out-of-scope work up front protects your launch date and prevents surprise handoff gaps.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "Mid-sprint feature additions",
                detail:
                  "New user roles, unscheduled pages, or extra workflows introduced after Day 1 move to a written change order or a follow-on sprint.",
              },
              {
                lead: "Custom billing engines",
                detail:
                  "Usage metering, proration ledgers, multi-currency tax logic, and dunning state machines belong in a 3 to 6 week Audit-Ready Build.",
              },
              {
                lead: "Multi-region failover",
                detail:
                  "Active-active database replication, regional data residency routing, and automated disaster-recovery drills exceed a 15-day footprint.",
              },
              {
                lead: "Unverified third-party API rewrites",
                detail:
                  "Undocumented legacy APIs, missing sandbox credentials, or broken partner webhooks cannot be reverse-engineered inside a fixed 15-day schedule.",
              },
              {
                lead: "Ongoing post-launch operations",
                detail:
                  "24/7 on-call monitoring, continuous feature iteration, and monthly content updates sit outside the 14-day defect fix window.",
              },
            ],
          },
        },
        {
          type: "artifact",
          filename: "written-exclusions-change-order.yaml",
          language: "yaml",
          code: `engagement:
  track: "15-day-launch-sprint"
  scope_status: "frozen-before-day-1"
  revision_rounds_included: 2
  defect_fix_window_days: 14
  verification_included:
    - "Manual QA against signed acceptance criteria"
    - "Security review of auth, forms, and API edges"
    - "Compliance Assessments (baseline posture)"
    - "WCAG 2.2 accessibility check"

written_exclusions:
  - id: "EX-01"
    item: "Mid-sprint feature additions"
    handling: "Log in Phase 2 backlog or issue signed change order"
  - id: "EX-02"
    item: "Custom billing engines and usage metering"
    handling: "Route to 3 to 6 week Audit-Ready Build"
  - id: "EX-03"
    item: "Multi-region failover and active-active replication"
    handling: "Route to 3 to 6 week Audit-Ready Build"
  - id: "EX-04"
    item: "Unverified third-party API rewrites without sandbox access"
    handling: "Requires working sandbox and schema sign-off prior to Day 1"
  - id: "EX-05"
    item: "Ongoing post-launch operations and 24/7 on-call support"
    handling: "Separate post-launch retainer or internal team handover"

change_order_record:
  request_id: "CO-001"
  requested_by: "<client_owner>"
  summary: "<one-sentence description of requested delta>"
  impact_on_launch_date: "<none | +N calendar days>"
  replaces_frozen_item: "<none | spec_id>"
  approval_required:
    - "Client Product Owner"
    - "Delivery Project Lead"`,
        },
      ],
    },
    {
      id: "scope-freeze-readiness",
      number: "05",
      title: "Scope Freeze Readiness Checklist",
      lead: "Verify these six inputs before starting a 15-day Launch Sprint so Day 1 begins with code instead of waiting on access",
      marginNote: {
        label: "Kickoff gate",
        text: "If two or more items remain open, schedule a short discovery brief or move directly to a 3 to 6 week Audit-Ready Build.",
      },
      blocks: [
        {
          type: "checklist",
          title: "Scope Freeze Readiness Checklist",
          items: [
            {
              id: "single-decision-owner",
              task: "Assign one client decision owner for approvals and revision rounds",
              criteria:
                "One named owner can sign off on both revision rounds within 24 hours so the 15-day clock never stalls.",
            },
            {
              id: "locked-user-flows",
              task: "Lock the exact screen list and primary user journey",
              criteria:
                "Every page, form state, and error path is documented in a signed specification before Day 1.",
            },
            {
              id: "verified-api-sandboxes",
              task: "Provision working sandbox credentials for every third-party integration",
              criteria:
                "API keys, webhook secrets, and sample payloads are tested before sprint kickoff.",
            },
            {
              id: "brand-and-copy-inputs",
              task: "Deliver final brand assets, domain access, and core copy",
              criteria:
                "Logos, typography licenses, legal pages, and DNS credentials are ready in a shared folder.",
            },
            {
              id: "written-exclusions-signed",
              task: "Sign the written exclusions and change-order sheet",
              criteria:
                "Both teams agree on what is deferred to Phase 2 and how mid-sprint requests are handled.",
            },
            {
              id: "audit-evidence-decision",
              task: "Confirm whether you need baseline Compliance Assessments or a 10-item Compliance Evidence Pack",
              criteria:
                "Enterprise procurement or external audit timelines trigger the 3 to 6 week Audit-Ready Build track.",
            },
          ],
        },
        {
          type: "callout",
          title: "Not sure which track fits your release?",
          body: "Book a 15-min Scope Call to map your feature list against a 15-day frozen-scope Launch Sprint or a 3 to 6 week Audit-Ready Build. If you prefer to share architecture notes privately first, request an NDA or ask for a quick strategy brief before committing to a build track.",
        },
      ],
    },
  ],
  faqs: [
    {
      question:
        "What happens if a new feature comes up midway through a 15-day frozen-scope Launch Sprint?",
      answer:
        "The new request is recorded in a written change order rather than silently inserted into the active sprint. You can either swap out an unstarted item of equal complexity, defer the addition to a Phase 2 backlog, or extend the schedule by signed agreement so QA, security review, and WCAG 2.2 checks remain intact.",
    },
    {
      question:
        "Can we start with a 15-day Launch Sprint and expand into a 3 to 6 week Audit-Ready Build later?",
      answer:
        "Yes. Many teams validate demand with a focused rush MVP, booking flow, or custom site on a 15-day frozen-scope sprint, then move into a 3 to 6 week Audit-Ready Build once customer traction requires multi-tenant roles, mobile apps, RAG pipelines, or a 10-item Compliance Evidence Pack.",
    },
    {
      question:
        "Does the 10-item Compliance Evidence Pack make our product audit-approved on its own?",
      answer:
        "The 10-item Compliance Evidence Pack gives your team documented controls, architecture records, security verification outputs, and test evidence mapped to common framework requirements. Formal certification always stays with your organization and your external auditor.",
    },
    {
      question: "What does the 14-day defect fix window cover after launch?",
      answer:
        "For 14 calendar days after handover, any functional bug or behavior that diverges from the signed specification is fixed within the original engagement. Net-new features, third-party API changes introduced after launch, and ongoing operational support are handled separately.",
    },
  ],
  relatedSlugs: [
    "startup-security-evidence-pack-soc2-iso27001",
    "vendor-lock-in-checklist-before-hiring-an-agency",
    "production-readiness-architecture",
  ],
};
