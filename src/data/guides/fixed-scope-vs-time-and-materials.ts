import type { GuideDocument } from "./types";

export const fixedScopeVsTimeAndMaterialsGuide: GuideDocument = {
  slug: "fixed-scope-vs-time-and-materials-software-development",
  code: "G-08",
  title: "Fixed scope vs time and materials",
  summary:
    "Fixed-scope delivery with Written Exclusions, a signed Change Order workflow, and a 5-business-day Review SLA prevents unbounded scope drift on defined builds, while phased milestones outperform open-ended time and materials whenever product requirements evolve between releases.",
  topic: "Contracting and scope control",
  updated: "2026-12-23",
  readingMinutes: 8,
  author: "Ankit Mukherjee",
  authorRole: "Engineering Lead",
  schematic: {
    caption: "Five contracting controls that separate predictable software delivery from open-ended scope drift",
    nodes: [
      {
        chapterId: "model-comparison",
        index: "01",
        label: "Contract models",
        output: "Fixed Scope with Written Exclusions vs Open-Ended Time and Materials matrix",
      },
      {
        chapterId: "written-exclusions-and-sla",
        index: "02",
        label: "Scope guardrails",
        output: "Written Exclusions, Change Order gate, and 5-business-day Review SLA",
      },
      {
        chapterId: "sprint-vs-phased-build",
        index: "03",
        label: "Delivery tracks",
        output: "15-day frozen-scope Launch Sprint vs 3 to 6 week phased Audit-Ready Build",
      },
      {
        chapterId: "change-order-template",
        index: "04",
        label: "SOW template",
        output: "Copyable Change Order and 5-Business-Day Review SLA specification",
      },
      {
        chapterId: "pre-contract-checklist",
        index: "05",
        label: "Buyer checklist",
        output: "Pre-Contract Scope Protection Checklist and Scope Call next step",
      },
    ],
  },
  chapters: [
    {
      id: "model-comparison",
      number: "01",
      title: "Compare fixed scope with written exclusions against open-ended time and materials",
      lead: "Scope creep happens when contracts leave boundaries implicit instead of writing down what sits outside the build",
      marginNote: {
        label: "Root cause of drift",
        text: "Most disputes stem from unstated assumptions about integrations, edge cases, or review turnaround rather than engineering speed.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Founders and CTOs usually pick between fixed scope and time and materials based on habit. Both models break down when the Statement of Work omits clear boundaries. A loose fixed-scope proposal encourages vendors to cut QA or defer edge cases once the schedule tightens, while an open-ended time and materials agreement allows undocumented requests to stretch a release across months.",
            "Compare both contracting structures by how they govern exclusions, change approvals, review turnaround, and handover verification before signing.",
          ],
        },
        {
          type: "matrix",
          leftTitle: "Fixed Scope with Written Exclusions",
          rightTitle: "Open-Ended Time and Materials",
          rows: [
            {
              left: "Deliverables, screens, endpoints, and out-of-scope exclusions are documented and signed before Day 1",
              right: "Backlog stays fluid and grows through ad-hoc tickets or chat threads during active development",
            },
            {
              left: "New features or architecture shifts require a written Change Order with schedule impact signed by both sides",
              right: "Scope additions absorb engineering hours immediately with little visibility into launch date impact",
            },
            {
              left: "Revision rounds are capped in writing (2 rounds on a 15-day sprint, 3 rounds on a 3 to 6 week build)",
              right: "Endless aesthetic or structural tweaks repeat across sprints without a formal acceptance gate",
            },
            {
              left: "A 5-business-day Review SLA keeps staging feedback moving so milestones close on schedule",
              right: "Delayed stakeholder feedback leaves engineers idle or reworking stale branches weeks later",
            },
            {
              left: "QA, security verification, and a 14-day defect fix window are tied to the signed specification",
              right: "Defect remediation blends into ongoing sprint hours, making it hard to separate bugs from new work",
            },
            {
              left: "Clear handover trigger transfers source repositories, cloud accounts, and documentation on completion",
              right: "Long-running retainers can blur ownership of infrastructure, runbooks, and release pipelines",
            },
          ],
        },
      ],
    },
    {
      id: "written-exclusions-and-sla",
      number: "02",
      title: "Use Written Exclusions, Change Orders, and a 5-business-day Review SLA to stop scope creep",
      lead: "Three written clauses turn vague expectations into an auditable delivery contract",
      marginNote: {
        label: "DecBricks standard",
        text: "Every Statement of Work lists what we build, what we explicitly exclude, how changes are approved, and how fast milestones are reviewed.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "A list of included features is only half of a clean contract. Without an equally explicit exclusions list, two teams can read the same bullet point and assume completely different engineering surfaces. A line like user authentication can mean email magic links to one team and enterprise SSO with SCIM provisioning to another.",
            "DecBricks pairs three mechanisms in every engagement so both the client team and the engineering pod share one source of truth from kickoff through handover.",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "Written Exclusions",
                detail:
                  "Before Day 1, the specification names every adjacent capability that sits outside the current phase, such as multi-region failover, custom reporting engines, legacy data migrations, or native mobile apps. Calling exclusions out in writing removes silent assumptions and keeps engineering focused on the shipped release.",
              },
              {
                lead: "Signed Change Orders",
                detail:
                  "When a founder or product lead introduces a net-new workflow, third-party integration, or data model change mid-build, work on that addition stays paused until a short Change Order documents the delta, acceptance criteria, and timeline shift. Both parties sign before code is written.",
              },
              {
                lead: "5-Business-Day Review SLA",
                detail:
                  "Each milestone lands on a staging environment with verification notes. The client team has 5 business days to review the build against the signed spec, log revision items, or submit a Change Order. If feedback stalls past 5 business days, the timeline adjusts transparently rather than compressing QA at the end.",
              },
            ],
          },
        },
        {
          type: "prose",
          paragraphs: [
            "These clauses also protect technical readiness. When security controls or compliance documentation are part of the build, the specification states which controls are built to target frameworks and what evidence is documented at handover. Formal certification always stays with the client and their external auditor.",
          ],
        },
      ],
    },
    {
      id: "sprint-vs-phased-build",
      number: "03",
      title: "Match the contract structure to a 15-day Launch Sprint or a phased Audit-Ready Build",
      lead: "Choose frozen scope when every screen is known upfront, and choose phased milestones when architecture needs staged verification",
      marginNote: {
        label: "Track selection",
        text: "Do not force a multi-role SaaS build into a 15-day frozen sprint, and do not sign an open-ended retainer for a bounded launch.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Fixed scope fails most often when teams apply a single-phase freeze to a complex product that still requires milestone-level feedback. Separating short frozen-scope sprints from phased Audit-Ready Builds solves that mismatch without falling back to open-ended hourly contracts.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "When a 15-day frozen-scope Launch Sprint fits",
                detail:
                  "Use the 15-day Launch Sprint when every page, user flow, copy input, and third-party integration can be locked before Day 1. It includes 2 revision rounds tied strictly to the signed specification, manual QA, security review, WCAG 2.2 checks, and a 14-day defect fix window against the signed spec. Ideal for custom websites, booking flows, rush MVPs, and bounded AI workflows.",
              },
              {
                lead: "When a phased 3 to 6 week Audit-Ready Build fits",
                detail:
                  "Use the Audit-Ready Build for full SaaS products, mobile apps, or AI and RAG systems that span multiple user roles and integrations. A dedicated 2 to 5 person pod with an Executive PM and Project Lead delivers across planned milestones with daily staging builds, 3 revision rounds across staging drops, Pre-Delivery Security Verification, a 10-item compliance readiness evidence pack, and a 14-day defect fix window after handover.",
              },
              {
                lead: "When time and materials still fits",
                detail:
                  "Time and materials works best for narrow technical spikes, exploratory prototypes with unknown API feasibility, or ongoing post-launch iteration after your core repository, CI pipeline, and architecture documentation already sit in your own accounts.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "change-order-template",
      number: "04",
      title: "Copy this Change Order and 5-Business-Day Review SLA template before signing",
      lead: "Attach a machine-readable governance block to your Statement of Work so change decisions take minutes instead of weeks",
      marginNote: {
        label: "Zero ambiguity",
        text: "Keep change orders short: state what changed, what was excluded, which milestone moves, and what acceptance test closes the item.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Scope disputes escalate when change requests live inside scattered Slack messages or call transcripts. Attach the template below to your Statement of Work or repository docs folder so every mid-build adjustment follows one repeatable record.",
          ],
        },
        {
          type: "artifact",
          filename: "change-order-and-review-sla.yaml",
          language: "yaml",
          code: `scope_governance:
  engagement_track: "15-day-launch-sprint | 3-to-6-week-audit-ready-build"
  revision_rounds_included: 2 # Use 2 for 15-day Launch Sprint; 3 for Audit-Ready Build
  defect_fix_window_days: 14  # Covers reproducible defects against signed spec after handover

written_exclusions:
  - "Third-party vendor account creation, paid API approvals, or app store review delays"
  - "Net-new user roles, permissions, or workflows added after Day 1 specification freeze"
  - "Legacy database migrations or data cleansing outside documented schema mappings"
  - "External auditor engagement or formal third-party certification (stays with client and auditor)"

review_sla:
  staging_delivery_notice: "Written milestone drop note with staging URL and test checklist"
  client_review_window_business_days: 5
  review_outcomes:
    - "approved: milestone closes and next phase proceeds on schedule"
    - "revision_requested: logged against remaining spec-bound revision rounds"
    - "change_order_required: new capability routed to change_order record below"
  late_review_rule: "Review delays beyond 5 business days shift target handover day-for-day"

change_order_record:
  change_order_id: "CO-001"
  requested_by: "Client Product Lead"
  date_submitted: "YYYY-MM-DD"
  summary_of_delta: "Describe exact screen, endpoint, integration, or schema change"
  affected_exclusions: "List any item moved from written_exclusions into active scope"
  acceptance_criteria:
    - "Observable behavior verified on staging"
    - "Security and regression checks updated to cover new surface"
  schedule_impact_days: 0
  updated_handover_date: "YYYY-MM-DD"
  approval_status: "pending | approved | deferred_to_next_phase"
  signed_by_client: ""
  signed_by_delivery_lead: ""`,
        },
      ],
    },
    {
      id: "pre-contract-checklist",
      number: "05",
      title: "Run this Pre-Contract Scope Protection Checklist before kickoff",
      lead: "Verify every guardrail in writing before committing engineering days or launch dates",
      marginNote: {
        label: "Sign-off gate",
        text: "If a vendor resists writing down exclusions or defect fix terms before kickoff, expect friction the moment requirements shift.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Walk through these eight checks on any fixed-scope or time and materials proposal before signing. Every unchecked item represents an unwritten assumption that tends to surface right before launch.",
          ],
        },
        {
          type: "checklist",
          title: "Pre-Contract Scope Protection Checklist",
          items: [
            {
              id: "written-exclusions-section",
              task: "Confirm a dedicated Written Exclusions section exists in the SOW",
              criteria: "Out-of-scope integrations, roles, migrations, and deferred features are named explicitly before Day 1",
            },
            {
              id: "acceptance-criteria-per-milestone",
              task: "Attach testable acceptance criteria to every milestone",
              criteria: "Each deliverable defines observable pass/fail checks on staging rather than vague feature labels",
            },
            {
              id: "revision-rounds-defined",
              task: "Verify the exact number of revision rounds and what counts as a revision",
              criteria: "Contract distinguishes spec-bound adjustments (2 rounds on a sprint, 3 on a phased build) from net-new features",
            },
            {
              id: "change-order-approval-gate",
              task: "Require written Change Order sign-off before unapproved work starts",
              criteria: "No undocumented chat or call request alters the timeline without a signed delta record",
            },
            {
              id: "five-day-review-sla",
              task: "Lock in the 5-business-day Review SLA for both teams",
              criteria: "Staging review deadlines and day-for-day schedule shift rules are agreed in writing prior to kickoff",
            },
            {
              id: "defect-fix-window",
              task: "Separate the 14-day defect fix window from new feature requests",
              criteria: "Post-handover bugs that violate the signed spec are fixed within 14 days without opening a new contract",
            },
            {
              id: "account-and-repo-ownership",
              task: "Confirm client ownership of repositories, cloud accounts, and domains",
              criteria: "Code commits land in client-controlled or transferable repos with documented handover on completion",
            },
            {
              id: "security-and-audit-boundary",
              task: "Document the security verification and compliance evidence boundary",
              criteria: "SOW specifies tested controls and readiness evidence while stating formal certification stays with the client and their external auditor",
            },
          ],
        },
        {
          type: "callout",
          title: "Book a 15-min Scope Call",
          body: "Bring your feature list, launch window, and open questions to a 15-min Scope Call. We will map whether your build fits a 15-day frozen-scope Launch Sprint or a 3 to 6 week phased Audit-Ready Build with Written Exclusions and a 5-business-day Review SLA. If you prefer to share architecture details under confidentiality first, request a mutual NDA or a quick strategy brief before booking.",
        },
      ],
    },
  ],
  faqs: [
    {
      question: "What happens if requirements change mid-build under a fixed-scope contract?",
      answer:
        "Engineering continues on the signed scope while the requested change is written into a short Change Order. The record states the exact feature delta, acceptance criteria, and schedule impact. Work on the addition starts only after both parties approve it, or the item is logged for the next phase so the current release date stays intact.",
    },
    {
      question: "Why does a 5-business-day Review SLA matter for both fixed-scope and phased builds?",
      answer:
        "Unbounded review waits are one of the most common hidden causes of missed launches. A 5-business-day Review SLA gives your team a predictable window to inspect staging builds and gather stakeholder feedback, while ensuring the engineering pod is never forced to compress QA at the end of a sprint.",
    },
    {
      question: "How do revision rounds differ from the 14-day defect fix window?",
      answer:
        "Revision rounds (2 rounds on a 15-day Launch Sprint, 3 rounds on a 3 to 6 week Audit-Ready Build) cover iterative refinements to UI, copy placement, and workflow polish within the signed specification during active delivery. The 14-day defect fix window applies after handover and covers reproducible defects where shipped behavior breaks the signed specification.",
    },
    {
      question: "When should a team still choose time and materials over a fixed-scope or phased build?",
      answer:
        "Choose time and materials for short exploratory R&D spikes where third-party API feasibility is unknown, or for steady post-launch iteration after your initial product is live, documented, and running inside repositories and cloud accounts your company already owns.",
    },
  ],
  relatedSlugs: [
    "15-day-launch-sprint-vs-full-mvp-cost",
    "vendor-lock-in-checklist-before-hiring-an-agency",
    "dev-agency-vs-freelancers-vs-productized-pod",
  ],
};
