import type { ServiceCategory } from "./types";

const GROWTH_PHASES = [
  {
    step: "01",
    title: "Baseline and tracking audit",
    detail: "Verify clean conversion tracking, domain health, and landing page readiness before spend or outreach.",
  },
  {
    step: "02",
    title: "Infrastructure and asset setup",
    detail: "Build accounts, campaigns, sequences, pages, and CRM pipelines inside your own tools.",
  },
  {
    step: "03",
    title: "Controlled launch and QA",
    detail: "Verify every form, UTM, deliverability record, and attribution event end to end.",
  },
  {
    step: "04",
    title: "Readable reporting and iteration",
    detail: "Plain-English weekly reporting on activity, cost per action, and next tests — zero vanity metrics.",
  },
];

const GROWTH_FRAMING_NOTE =
  "Framed strictly as infrastructure setup, campaign execution, and readable reporting. We never promise guaranteed ROI, fixed lead volumes, or ranking positions — we build clean systems inside your accounts so you can measure what works honestly.";

export const GROWTH_ACQUISITION: ServiceCategory = {
  slug: "growth-and-customer-acquisition",
  index: "05",
  code: "GRW-05",
  title: "Growth and customer acquisition",
  shortTitle: "Growth & acquisition",
  tagline: "Honest setup and execution across paid ads, outreach, technical SEO, CRO, and analytics",
  summary:
    "In-house marketing, content, outreach, and technical SEO circles running on the same calendar as engineering — focused on clean infrastructure, disciplined execution, and verifiable tracking.",
  framingNote: GROWTH_FRAMING_NOTE,
  spotlightHighlights: [
    {
      title: "Setup and execution, zero ROI hype",
      detail:
        "We build durable acquisition systems — tracking, pages, ad structures, and outbound infra — and report real numbers without fabricated projections.",
      meta: "Honest scope",
    },
    {
      title: "Every ad account and list stays yours",
      detail:
        "Google Ads, Meta, LinkedIn, GA4, sending domains, and CRM data live in your organization's accounts from day one.",
      meta: "Full account ownership",
    },
    {
      title: "Tightly wired to engineering",
      detail:
        "Landing pages, server-side tracking, schema markup, and CRM webhooks ship cleanly because growth sits next to code.",
      meta: "One release calendar",
    },
  ],
  phases: GROWTH_PHASES,
  services: [
    {
      slug: "paid-ad-campaigns",
      categorySlug: "growth-and-customer-acquisition",
      code: "S5B-ADS",
      title: "Paid ad campaigns",
      shortTitle: "Paid ads",
      tagline: "Google, Meta, and LinkedIn campaign setup, tracking, and ongoing management",
      summary:
        "Structured paid acquisition built on clean conversion tracking, disciplined keyword and audience segmentation, and clear creative testing — managed inside your own ad accounts.",
      stages: ["growth", "scale"],
      engagementModel: "Setup sprint + monthly ops",
      typicalCadence: "2-week setup + monthly",
      stack: ["Google Ads", "Meta Ads", "LinkedIn Ads", "GTM / Server Tracking", "Landing Pages"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Account structure and audience architecture",
          detail: "Clean campaign segmentation by intent, negative keyword lists, and clear budget guardrails.",
          artifact: "Campaign buildout",
        },
        {
          index: "02",
          title: "Conversion tracking verification",
          detail: "End-to-end event QA across forms, bookings, and purchases before a single dollar is spent.",
          artifact: "Verified pixel / CAPI setup",
        },
        {
          index: "03",
          title: "Ad copy and creative variants",
          detail: "Specific, message-matched ad sets paired with dedicated landing page angles.",
          artifact: "Creative & copy matrix",
        },
        {
          index: "04",
          title: "Weekly spend and test log",
          detail: "Readable summary of spend, click-through, cost per qualified action, and next pruning steps.",
          artifact: "Weekly performance memo",
        },
      ],
      fits: [
        "Businesses with a validated offer and clear unit economics ready to test paid channels",
        "Teams burning budget on broad, unsegmented campaigns with broken conversion tracking",
        "B2B or local service companies launching high-intent Google Search or LinkedIn campaigns",
      ],
      notAFit: [
        "Offers with zero customer validation expecting paid ads to fix product-market fit",
        "Engagements requesting pay-for-performance or guaranteed ROAS contracts",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "Who pays the ad platforms and owns the ad accounts?",
          answer:
            "You do. Billing cards and account ownership stay directly with Google, Meta, and LinkedIn under your business manager.",
        },
        {
          question: "Do you guarantee a specific cost per lead or ROAS?",
          answer:
            "No. Auction dynamics, offer strength, and sales follow-up are outside any agency's sole control. We guarantee clean setup, accurate tracking, and disciplined weekly testing.",
        },
        {
          question: "Can you also build dedicated landing pages for the campaigns?",
          answer:
            "Yes. Pairing paid search with fast, message-matched landing pages is one of the highest-leverage ways to reduce wasted spend.",
        },
      ],
      relatedSlugs: [
        "conversion-rate-optimization",
        "analytics-and-attribution-setup",
        "go-to-market-launch-support",
      ],
    },
    {
      slug: "cold-email-outreach-systems",
      categorySlug: "growth-and-customer-acquisition",
      code: "S5C-OUT",
      title: "Cold email outreach systems",
      shortTitle: "Cold email systems",
      tagline: "Sending infrastructure, verified lists, plain-text copy, and inbox operations",
      summary:
        "Build a compliant, deliverability-first outbound engine on secondary domains with proper DNS authentication, clean prospect sourcing, concise sequences, and CRM reply handoff.",
      stages: ["growth", "mvp"],
      engagementModel: "Infra setup + optional ops",
      typicalCadence: "2 to 3 weeks (incl. warmup)",
      stack: ["SPF / DKIM / DMARC", "Secondary Domains", "Email Verification", "Instantly / Smartlead", "CRM Sync"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Isolated sending infrastructure",
          detail: "Secondary domains, mailbox provisioning, SPF/DKIM/DMARC records, and gradual warmup schedule.",
          artifact: "Authenticated domain pool",
        },
        {
          index: "02",
          title: "Targeted, verified prospect lists",
          detail: "ICP-filtered contact sourcing with multi-step bounce verification to protect sender reputation.",
          artifact: "Cleaned CSV / CRM segment",
        },
        {
          index: "03",
          title: "Plain-text sequence copy",
          detail: "Short, specific, zero-fluff outreach threads with clear opt-out handling and A/B angles.",
          artifact: "Sequence library",
        },
        {
          index: "04",
          title: "Inbox ops and CRM handoff",
          detail: "Positive replies routed straight into your CRM or Slack with full thread context.",
          artifact: "Reply routing workflow",
        },
      ],
      fits: [
        "B2B startups and agencies building a repeatable direct-outreach channel",
        "Teams that damaged deliverability by blasting from their primary corporate domain",
        "Founders who want clean infrastructure handed over to their internal sales team",
      ],
      notAFit: [
        "High-volume spam blasts to unverified consumer lists",
        "Guaranteed booked-meeting quotas regardless of ICP or offer fit",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "Will cold outreach risk our main company email domain?",
          answer:
            "No. We isolate all outbound sending on dedicated secondary domains with strict daily volume caps so your primary workspace mail stays protected.",
        },
        {
          question: "How long does domain warmup take before sending?",
          answer:
            "Typically 14 days of automated warmup and DNS verification before launching live prospect sequences.",
        },
        {
          question: "Do we keep the sending domains and tools?",
          answer:
            "Yes. Domains, mailboxes, and sequencer accounts are provisioned under your ownership.",
        },
      ],
      relatedSlugs: [
        "crm-and-lead-nurture-setup",
        "go-to-market-launch-support",
        "crm-and-ops-automation",
      ],
    },
    {
      slug: "technical-seo-and-geo",
      categorySlug: "growth-and-customer-acquisition",
      code: "GRW-SEO",
      title: "Technical SEO and GEO",
      shortTitle: "Technical SEO & GEO",
      tagline: "Indexing, structured schema, llms.txt, crawl hygiene, and site speed",
      summary:
        "Make sure search engines and AI answer engines can crawl, parse, and cite your site cleanly — covering canonicals, sitemaps, JSON-LD schema, Core Web Vitals, and machine-readable docs.",
      stages: ["scale", "growth"],
      engagementModel: "Fixed-scope technical sprint",
      typicalCadence: "2 to 4 weeks",
      stack: ["JSON-LD Schema", "XML Sitemaps", "llms.txt", "Core Web Vitals", "Search Console", "Astro / Next.js"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Crawl and indexation cleanup",
          detail: "Fix orphan pages, redirect chains, duplicate canonicals, robots rules, and sitemap errors.",
          artifact: "Technical audit + PRs",
        },
        {
          index: "02",
          title: "Structured JSON-LD schema",
          detail: "Validated Organization, Service, Product, BreadcrumbList, and FAQPage schema across templates.",
          artifact: "Validated schema layer",
        },
        {
          index: "03",
          title: "AI retrieval readiness (GEO)",
          detail: "Clean semantic HTML, structured `llms.txt`, and plain-text service summaries for AI crawlers.",
          artifact: "llms.txt + semantic audit",
        },
        {
          index: "04",
          title: "Core Web Vitals remediation",
          detail: "Eliminate layout shifts (CLS), optimize LCP images, and trim blocking client scripts.",
          artifact: "Before/after CWV trace",
        },
      ],
      fits: [
        "Sites with solid content that suffer from poor indexation, slow loads, or broken redirects",
        "Teams migrating domains or frameworks who must protect existing organic equity",
        "B2B sites wanting clean structured data for both Google and AI answer engines",
      ],
      notAFit: [
        "Backlink-buying schemes or black-hat link farms",
        "Guaranteed #1 Google ranking promises",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "What is GEO and how does it differ from technical SEO?",
          answer:
            "Generative Engine Optimization focuses on making factual product and service pages unambiguous, structured, and cleanly citable by AI search systems — building directly on strong technical SEO.",
        },
        {
          question: "Do you implement the fixes in code, or just deliver a spreadsheet?",
          answer:
            "We implement the fixes directly in your codebase via pull requests and verify them in Google Search Console.",
        },
        {
          question: "How soon do technical fixes show up?",
          answer:
            "Speed and schema validation are immediate on deploy; search re-crawling typically reflects changes over 2 to 8 weeks.",
        },
      ],
      relatedSlugs: [
        "content-and-bofu-seo",
        "custom-website-development",
        "analytics-and-attribution-setup",
      ],
    },
    {
      slug: "conversion-rate-optimization",
      categorySlug: "growth-and-customer-acquisition",
      code: "GRW-CRO",
      title: "Conversion rate optimization",
      shortTitle: "Conversion optimization",
      tagline: "Landing pages, form friction cleanup, and measurable funnel improvements",
      summary:
        "Fix the leaks between visitor arrival and booked call or checkout. We audit funnel drop-offs, simplify forms, sharpen page hierarchy, and ship clean landing page improvements.",
      stages: ["growth", "scale"],
      engagementModel: "Audit + implementation sprint",
      typicalCadence: "2 to 4 weeks",
      stack: ["Funnel Analytics", "Session Review", "Landing Pages", "Form UX", "A/B Test Setup"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Funnel and drop-off diagnosis",
          detail: "Step-by-step inspection of landing pages, pricing, forms, and mobile checkout friction.",
          artifact: "Prioritized CRO brief",
        },
        {
          index: "02",
          title: "Message and layout sharpening",
          detail: "Clearer above-the-fold positioning, specific proof placement, and reduced cognitive clutter.",
          artifact: "Redesigned key pages",
        },
        {
          index: "03",
          title: "Form and booking simplification",
          detail: "Trimmed fields, inline validation, faster load times, and cleaner calendar handoffs.",
          artifact: "Shipped form updates",
        },
        {
          index: "04",
          title: "Measurement and experiment log",
          detail: "Clean baseline vs post-change tracking so you can judge changes on real conversion data.",
          artifact: "Measurement report",
        },
      ],
      fits: [
        "Sites receiving steady traffic or paid clicks with weak form or booking completion",
        "Checkout and signup flows with avoidable mobile or validation friction",
        "Teams preparing landing pages before scaling paid ad budgets",
      ],
      notAFit: [
        "Low-traffic sites expecting statistically significant multivariate A/B tests in a week",
        "Dark-pattern urgency timers or fake scarcity popups",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "Can we do CRO without massive traffic for A/B testing?",
          answer:
            "Yes. On lower-traffic B2B sites, fixing obvious UX friction, slow loads, and unclear copy beats waiting months for A/B statistical significance.",
        },
        {
          question: "Do you actually code and deploy the page improvements?",
          answer:
            "Yes. Our designers and engineers ship the updated pages and forms directly into your repo.",
        },
        {
          question: "Do you use popups or countdown timers?",
          answer:
            "No. We improve conversion through clarity, speed, and low-friction flows — not manipulative dark patterns.",
        },
      ],
      relatedSlugs: [
        "ux-and-usability-audits",
        "paid-ad-campaigns",
        "website-redesign",
      ],
    },
    {
      slug: "analytics-and-attribution-setup",
      categorySlug: "growth-and-customer-acquisition",
      code: "GRW-ANA",
      title: "Analytics and attribution setup",
      shortTitle: "Analytics & attribution",
      tagline: "GA4, server-side event tracking, UTM discipline, and readable reporting",
      summary:
        "Replace messy tags and conflicting dashboards with a clean measurement layer. We configure GA4, server-side tagging, UTM capture into your CRM, and a single readable report.",
      stages: ["scale", "growth"],
      engagementModel: "Fixed-scope setup",
      typicalCadence: "1 to 3 weeks",
      stack: ["GA4", "Google Tag Manager", "Server-Side Tagging", "PostHog / Plausible", "UTM Capture"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Measurement plan and event taxonomy",
          detail: "Consistent naming for key actions (signup, booking, purchase) with zero redundant noise.",
          artifact: "Tracking spec sheet",
        },
        {
          index: "02",
          title: "Clean client + server-side tagging",
          detail: "Configured GA4/PostHog and server-side events with consent-mode respect and deduplication.",
          artifact: "QA-verified tag setup",
        },
        {
          index: "03",
          title: "UTM-to-CRM attribution bridge",
          detail: "First-touch and last-touch source parameters passed cleanly into form submissions and CRM records.",
          artifact: "Attribution script + CRM fields",
        },
        {
          index: "04",
          title: "Readable executive dashboard",
          detail: "One concise view of traffic sources, funnel steps, and qualified actions without 40 unused charts.",
          artifact: "Live dashboard + guide",
        },
      ],
      fits: [
        "Teams running ads or content who cannot tell which channel produced actual bookings",
        "Sites with double-counted conversions or broken GA4 migrations",
        "Privacy-conscious teams wanting clean Plausible, PostHog, or server-side setups",
      ],
      notAFit: [
        "Enterprise multi-touch econometric modeling requiring a dedicated data science team",
        "Tracking that ignores regional cookie or consent requirements",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "Do we have to use GA4, or can we use PostHog or Plausible?",
          answer:
            "We support GA4, PostHog, and Plausible. For product + marketing visibility in one place, PostHog is often cleaner; for Google Ads integration, GA4 stays useful.",
        },
        {
          question: "How do you verify events are not double-firing?",
          answer:
            "Every event is tested in staging and production debug views with unique event IDs and documented in a QA log.",
        },
        {
          question: "Will this slow down our website?",
          answer:
            "No. We strip bloated legacy scripts and defer or offload heavy tags server-side to protect page speed.",
        },
      ],
      relatedSlugs: [
        "paid-ad-campaigns",
        "technical-seo-and-geo",
        "crm-and-lead-nurture-setup",
      ],
    },
    {
      slug: "content-and-bofu-seo",
      categorySlug: "growth-and-customer-acquisition",
      code: "GRW-CNT",
      title: "Content and BOFU SEO",
      shortTitle: "Content & BOFU SEO",
      tagline: "Comparison, cost, use-case, and buyer-intent pages written with substance",
      summary:
        "Skip generic top-of-funnel blog filler. We research, write, and publish bottom-of-funnel pages — comparisons, implementation guides, and service hubs — for buyers actively evaluating solutions.",
      stages: ["growth", "scale"],
      engagementModel: "Page pack or monthly cadence",
      typicalCadence: "3 to 6 weeks",
      stack: ["Buyer-Intent Research", "Editorial Systems", "Internal Linking", "Schema", "Astro / CMS"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Buyer-intent topic architecture",
          detail: "Prioritized map of service, comparison, alternative, and cost-breakdown pages tied to real sales questions.",
          artifact: "BOFU content map",
        },
        {
          index: "02",
          title: "Substantive, human-edited pages",
          detail: "Specific, accurate pages grounded in your real product and process — zero AI fluff or filler.",
          artifact: "Published page set",
        },
        {
          index: "03",
          title: "Internal linking and conversion paths",
          detail: "Contextual links connecting buyer-intent pages directly to relevant service pages and booking flows.",
          artifact: "Link architecture",
        },
        {
          index: "04",
          title: "Indexation and search tracking",
          detail: "Submitted sitemaps and Search Console tracking by page group.",
          artifact: "Search Console baseline",
        },
      ],
      fits: [
        "B2B and service companies whose buyers search specific comparisons and implementation details",
        "Teams tired of publishing generic blog posts that attract zero qualified inquiries",
        "Sites launching structured service or use-case directories",
      ],
      notAFit: [
        "Programmatic thin-content spam farms pumping out thousands of swapped-city pages",
        "Guaranteed organic traffic quotas",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "What makes a BOFU page different from a normal blog post?",
          answer:
            "BOFU (bottom-of-funnel) pages answer concrete evaluation questions — scope, trade-offs, alternatives, and integration specifics — for readers already considering a purchase.",
        },
        {
          question: "Do you interview our team so the content is actually accurate?",
          answer:
            "Yes. Short subject-matter interviews ensure every technical detail and trade-off reflects how you actually work.",
        },
        {
          question: "Can you publish directly into our Astro or CMS repo?",
          answer:
            "Yes. We deliver cleanly formatted pages with metadata, schema, and internal links ready to merge.",
        },
      ],
      relatedSlugs: [
        "technical-seo-and-geo",
        "custom-website-development",
        "conversion-rate-optimization",
      ],
    },
    {
      slug: "go-to-market-launch-support",
      categorySlug: "growth-and-customer-acquisition",
      code: "GRW-GTM",
      title: "Go-to-market launch support",
      shortTitle: "GTM launch support",
      tagline: "Coordinated positioning, launch assets, and channel setup for new releases",
      summary:
        "Ship your MVP or major release to an actual audience instead of silence. Our marketing, content, and strategy circles coordinate landing pages, launch assets, outreach, and tracking on one release calendar.",
      stages: ["mvp", "growth"],
      engagementModel: "Fixed-scope launch sprint",
      typicalCadence: "3 to 5 weeks",
      stack: ["Positioning", "Launch Pages", "Email & Social Assets", "Tracking", "Release Calendar"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Launch positioning and messaging brief",
          detail: "Clear ICP definition, headline hierarchy, objection answers, and proof points grounded in real features.",
          artifact: "Messaging playbook",
        },
        {
          index: "02",
          title: "Launch page and conversion flow",
          detail: "Fast launch landing page wired to waitlist, booking, or onboarding with full event tracking.",
          artifact: "Live launch page",
        },
        {
          index: "03",
          title: "Multi-channel launch asset kit",
          detail: "Product walkthrough visuals, announcement posts, email launch sequence, and partner outreach drafts.",
          artifact: "Channel asset pack",
        },
        {
          index: "04",
          title: "Launch-week runbook",
          detail: "Day-by-day publishing checklist, feedback capture, and post-launch review template.",
          artifact: "Release checklist",
        },
      ],
      fits: [
        "Startups launching their first MVP alongside engineering",
        "Product teams announcing a new tier, integration, or vertical offering",
        "Founders who want engineering and marketing synchronized on one calendar",
      ],
      notAFit: [
        "Paid PR wire blasts or guaranteed press placements",
        "Viral stunt campaigns disconnected from the actual product",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "When should we start GTM prep relative to engineering?",
          answer:
            "Ideally 3 to 4 weeks before launch so messaging, assets, tracking, and early-user lists are ready the day code goes live.",
        },
        {
          question: "Can this run alongside an MVP build with Decbricks?",
          answer:
            "Yes — that is how our circles work best. Product, design, and growth share one PMO calendar.",
        },
        {
          question: "Do you handle post-launch iteration?",
          answer:
            "We review first-two-week data with you and recommend which single acquisition channel deserves follow-up investment.",
        },
      ],
      relatedSlugs: [
        "mvp-development",
        "cold-email-outreach-systems",
        "paid-ad-campaigns",
      ],
    },
    {
      slug: "crm-and-lead-nurture-setup",
      categorySlug: "growth-and-customer-acquisition",
      code: "GRW-CRM",
      title: "CRM and lead nurture setup",
      shortTitle: "CRM & lead nurture",
      tagline: "Clean pipeline stages, follow-up sequences, and frictionless booking handoff",
      summary:
        "Make sure every inbound inquiry or warm reply gets a timely, relevant response. We structure your CRM pipeline, connect forms and calendars, and build plain-text nurture sequences.",
      stages: ["growth", "scale"],
      engagementModel: "Fixed-scope setup",
      typicalCadence: "2 to 3 weeks",
      stack: ["HubSpot", "Pipedrive", "Attio", "Cal.com", "Resend / Customer.io", "Webhooks"],
      framingNote: GROWTH_FRAMING_NOTE,
      deliverables: [
        {
          index: "01",
          title: "Pipeline stages and qualification fields",
          detail: "Clear deal stages, exit criteria, and required properties aligned to how you actually sell.",
          artifact: "CRM pipeline config",
        },
        {
          index: "02",
          title: "Form, booking, and attribution wiring",
          detail: "Every website form and Cal.com booking creates or updates the right contact with source UTMs.",
          artifact: "Live CRM integrations",
        },
        {
          index: "03",
          title: "Triggered follow-up sequences",
          detail: "Concise, helpful post-inquiry, pre-call, and no-show follow-up emails that pause automatically on reply.",
          artifact: "Email sequence library",
        },
        {
          index: "04",
          title: "Team playbook and hygiene rules",
          detail: "Short operational guide for logging notes, moving deals, and keeping pipeline reports accurate.",
          artifact: "Sales ops guide",
        },
      ],
      fits: [
        "Founders tracking leads across sticky notes, inboxes, and half-configured CRMs",
        "Service businesses wanting automated pre-call prep and no-show recovery",
        "Teams connecting paid ads or cold outreach directly into a structured sales pipeline",
      ],
      notAFit: [
        "100-seat Salesforce enterprise migrations with custom Apex code",
        "Aggressive daily spam drips to unengaged contacts",
      ],
      phases: GROWTH_PHASES,
      faqs: [
        {
          question: "Which CRM should a small or mid-size team pick?",
          answer:
            "We recommend the simplest tool that fits your workflow — typically Attio, Pipedrive, or HubSpot Starter — avoiding bloated enterprise tiers until needed.",
        },
        {
          question: "Do nurture emails stop automatically when someone replies or books?",
          answer:
            "Yes. Every sequence checks reply and booking status so prospects never get awkward automated follow-ups after responding.",
        },
        {
          question: "Can you migrate our existing spreadsheet contacts cleanly?",
          answer:
            "Yes. We deduplicate, normalize fields, and import your existing contacts before turning automations on.",
        },
      ],
      relatedSlugs: [
        "crm-and-ops-automation",
        "online-booking-and-scheduling",
        "cold-email-outreach-systems",
      ],
    },
  ],
};
