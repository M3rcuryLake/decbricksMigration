export type StageId = "first-mvp" | "growth-stage" | "enterprise";

export interface StageProfile {
  id: StageId;
  label: string;
  headline: string;
  summary: string;
  detail: string;
  activeCircles: string[];
  pricingModel: string;
  cadence: string;
  handover: string;
  nodes: {
    engineering: boolean;
    design: boolean;
    pmoQa: boolean;
    growth: boolean;
    security: boolean;
  };
}

export interface DeliveryGate {
  step: string;
  title: string;
  summary: string;
  artifactTitle: string;
  owner: string;
  check: string;
  guarantee: string;
  details: string[];
}

export interface CalendarPhase {
  id: string;
  label: string;
  window: string;
  pmoMilestone: string;
  engineeringTrack: string;
  growthTracks: {
    circle: string;
    output: string;
  }[];
}

export interface SurfaceRow {
  domain: string;
  affected: string;
  effective: string;
}

export interface GovernanceItem {
  id: string;
  title: string;
  summary: string;
  body: string;
  clause: string;
}

export const STAGE_PROFILES: StageProfile[] = [
  {
    id: "first-mvp",
    label: "First MVP",
    headline: "Fixed scope to launch",
    summary:
      "Built for founders shipping a first version that must hold real users, pass security review, and move straight into acquisition.",
    detail:
      "You get written deliverables with fixed pricing, weekly staging builds reviewed by a named partner, and full ownership of your code, cloud accounts, and launch assets from day one.",
    activeCircles: ["Product engineering", "Product design", "In-house PMO and QA", "Growth launch circle"],
    pricingModel: "Written deliverables with fixed pricing",
    cadence: "Weekly staging builds with named partner review",
    handover: "Source code, cloud accounts, domains, and launch assets",
    nodes: {
      engineering: true,
      design: true,
      pmoQa: true,
      growth: true,
      security: true,
    },
  },
  {
    id: "growth-stage",
    label: "Growth stage",
    headline: "Scale product and growth",
    summary:
      "For post-launch teams scaling product velocity while marketing, content, production, outreach, and strategy run on the same roadmap.",
    detail:
      "Phased milestones keep feature releases, campaigns, and outreach aligned on one PMO calendar, with ad accounts, attribution data, and creative files owned inside your organization.",
    activeCircles: ["Engineering squad", "Marketing", "Content creation", "Production", "Outreach", "Strategy"],
    pricingModel: "Phased partnership scoped by milestone",
    cadence: "Shared PMO calendar aligning feature drops and campaigns",
    handover: "Ad accounts, analytics attribution, code, and creative files",
    nodes: {
      engineering: true,
      design: true,
      pmoQa: true,
      growth: true,
      security: true,
    },
  },
  {
    id: "enterprise",
    label: "Enterprise",
    headline: "Build with continuous security",
    summary:
      "Our engineers, PMO, QA, and strategy circles own workstreams end to end or plug directly into your existing engineering teams.",
    detail:
      "Every cycle runs under mutual NDA with pre-release effective surface sign-off, audit-ready documentation, and clean runbooks handed over alongside 100% client IP.",
    activeCircles: ["Senior engineering", "In-house PMO and QA", "Security architecture", "Compliance documentation"],
    pricingModel: "Phased partnership under mutual NDA",
    cadence: "Pre-release effective surface sign-off on every cycle",
    handover: "Audit-ready documentation, runbooks, and full client IP",
    nodes: {
      engineering: true,
      design: false,
      pmoQa: true,
      growth: false,
      security: true,
    },
  },
];

export const DELIVERY_GATES: DeliveryGate[] = [
  {
    step: "01",
    title: "Written scope before code",
    summary:
      "A named partner reviews your brief within one working day. We align on goals, stage, and which circles fit before writing a single line.",
    artifactTitle: "Signed architecture brief",
    owner: "Named partner and technical lead",
    check: "Explicit deliverables, boundaries, and out-of-scope referrals",
    guarantee: "Mutual NDA signed before private repos or docs are shared",
    details: [
      "Fixed pricing for defined MVPs; phased milestones for ongoing partnerships",
      "Product and marketing stakeholders join the kickoff call together",
      "Security and compliance requirements mapped into the architecture early",
    ],
  },
  {
    step: "02",
    title: "Repo and QA baseline in your name",
    summary:
      "Every repository, cloud account, domain, and analytics container is provisioned inside your organization from day one.",
    artifactTitle: "Client-owned environment",
    owner: "In-house PMO and engineering lead",
    check: "Access rules, CI checks, and acceptance criteria locked before sprint one",
    guarantee: "Zero vendor lock-in across code, cloud, DNS, and ad accounts",
    details: [
      "Credentials live in your vault, never on personal studio accounts",
      "Acceptance tests and QA checklists written alongside technical specs",
      "Shared milestone calendar connects engineering and growth owners",
    ],
  },
  {
    step: "03",
    title: "Weekly staging and effective surface review",
    summary:
      "You inspect working software every week on a live staging link while our in-house PMO and QA team audits what the release exposes.",
    artifactTitle: "Weekly staging build and QA sign-off",
    owner: "In-house PMO and QA team",
    check: "Effective surface analyzed before anything reaches production",
    guarantee: "Continuous security practices built into every sprint, not patched later",
    details: [
      "Engineering leads review code and architecture on every pull request",
      "PMO and QA verify acceptance criteria and exposure boundaries",
      "Growth circles prepare messaging and launch assets while features compile",
    ],
  },
  {
    step: "04",
    title: "Clean production transfer",
    summary:
      "Upon final payment, every repository, credential, cloud environment, domain, creative file, and runbook transfers cleanly to your team.",
    artifactTitle: "Production handover pack",
    owner: "Delivery lead and client engineering",
    check: "Runbooks, access audit, and compliance documentation delivered",
    guarantee: "100% client ownership written directly into the contract",
    details: [
      "Supporting security and compliance docs prepared for external auditors",
      "Optional transition into ongoing growth circles or active enterprise sprints",
      "Clear documentation so any engineer can maintain what we shipped",
    ],
  },
];

export const PARALLEL_CALENDAR: CalendarPhase[] = [
  {
    id: "kickoff",
    label: "Kickoff",
    window: "Sprint 0",
    pmoMilestone: "Shared scope brief and milestone calendar locked",
    engineeringTrack: "Architecture blueprint, threat model, and client-owned repo baseline",
    growthTracks: [
      { circle: "Strategy", output: "ICP positioning and channel hypothesis" },
      { circle: "Content creation", output: "Core narrative and product proof outline" },
      { circle: "Marketing", output: "Analytics and attribution plan before launch" },
    ],
  },
  {
    id: "build",
    label: "Build sprints",
    window: "Weekly cadence",
    pmoMilestone: "Live staging demo and PMO acceptance review every week",
    engineeringTrack: "Core product flows, access controls, audit trails, and automated QA",
    growthTracks: [
      { circle: "Production", output: "Product walkthrough assets captured from real staging builds" },
      { circle: "Content creation", output: "Landing pages, documentation, and technical SEO structure" },
      { circle: "Outreach", output: "Target account lists and cold outreach sequences drafted" },
    ],
  },
  {
    id: "launch",
    label: "Launch window",
    window: "Release gate",
    pmoMilestone: "Effective surface sign-off clears production and campaign go-live",
    engineeringTrack: "Production deploy, monitoring hooks, and final QA regression sweep",
    growthTracks: [
      { circle: "Marketing", output: "Paid acquisition and conversion tracking verified live" },
      { circle: "Outreach", output: "Warm and outbound sequences activated against launch pages" },
      { circle: "Strategy", output: "First-week funnel review with product and engineering leads" },
    ],
  },
  {
    id: "scale",
    label: "Post-launch",
    window: "Ongoing cycle",
    pmoMilestone: "Handover completed or phased growth partnership renewed",
    engineeringTrack: "Iteration sprints, continuous security reviews, and performance tuning",
    growthTracks: [
      { circle: "Marketing", output: "Channel spend reallocated on verified attribution data" },
      { circle: "Content creation", output: "BOFU articles and case notes tied to real product releases" },
      { circle: "Strategy", output: "Quarterly roadmap alignment across product and acquisition" },
    ],
  },
];

export const SURFACE_COMPARISON: SurfaceRow[] = [
  {
    domain: "Exposure review",
    affected: "Damage and blast radius calculated after a production incident occurs",
    effective: "In-house PMO and QA map the effective surface before code ships",
  },
  {
    domain: "Security controls",
    affected: "Bolted on after launch when an enterprise buyer sends a questionnaire",
    effective: "Access control, audit trails, and threat modeling built from sprint one",
  },
  {
    domain: "Account ownership",
    affected: "Repos, cloud consoles, and ad accounts scattered on agency logins",
    effective: "Every repo, cloud account, domain, and credential created in your name",
  },
  {
    domain: "Compliance readiness",
    affected: "Unverified agency claims with missing evidence when auditors arrive",
    effective: "Controls and supporting documentation prepared for your external auditor",
  },
];

export const GOVERNANCE_LEDGER: GovernanceItem[] = [
  {
    id: "ownership",
    title: "Full ownership in writing",
    summary: "Code, credentials, domains, cloud accounts, and launch assets belong to you.",
    body: "Every repository, cloud environment, domain, ad account, and creative asset transfers upon final payment. That ownership clause is written directly into the engagement contract with zero lock-in.",
    clause: "Contractual IP transfer",
  },
  {
    id: "compliance",
    title: "SOC 2-ready vs certified boundary",
    summary: "We build the controls and documentation. An external auditor issues the certificate.",
    body: "Decbricks is not SOC 2 certified and never claims to issue formal audit certificates. Instead, we build access controls, logging, and security practices into your architecture and prepare the supporting evidence pack your external auditor reviews.",
    clause: "Honest compliance scope",
  },
  {
    id: "out-of-scope",
    title: "What we decline or refer out",
    summary: "We say no early when a system belongs with a specialized certified firm.",
    body: "We do not take on core authentication products, payments infrastructure, safety-critical systems, or engagements legally requiring a formally certified firm. When a brief crosses those boundaries, we decline transparently or refer you out.",
    clause: "Explicit refusal boundary",
  },
  {
    id: "nda",
    title: "Mutual NDA before private reviews",
    summary: "Private repositories and architecture docs stay protected from the first message.",
    body: "Mention NDA requirements in your brief or email hello@decbricks.com. We execute a mutual non-disclosure agreement before inspecting proprietary codebases, internal roadmaps, or customer data.",
    clause: "Pre-discovery protection",
  },
  {
    id: "co-delivery",
    title: "Working with your existing engineers",
    summary: "Own a workstream end to end, or plug directly into your internal roadmap.",
    body: "Our community of 100+ professionals adapts to your stage. Startups often hand us the full MVP and launch engine; enterprises plug our developers, PMO, QA, and growth circles directly into active internal teams.",
    clause: "Flexible squad topology",
  },
];
