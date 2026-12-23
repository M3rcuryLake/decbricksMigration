import type { GuideDocument } from "./types";

export const launchMvpFirst100UsersGuide: GuideDocument = {
  slug: "launch-mvp-and-first-100-users-playbook",
  code: "G-09",
  title: "Launch your MVP to 100 users",
  summary:
    "Teams reach their first 100 users faster by running product engineering and go-to-market execution from one shared roadmap, shipping WCAG 2.2 accessibility, technical SEO and GEO, BOFU buyer pages, warmed outbound domains, CRO, and plain-English attribution reporting alongside the application code.",
  topic: "Product & GTM",
  updated: "2026-12-23",
  readingMinutes: 8,
  author: "Ankit Mukherjee",
  authorRole: "Engineering Lead",
  schematic: {
    caption: "Five parallel tracks that connect MVP engineering directly to first-100-user acquisition",
    nodes: [
      {
        chapterId: "sequential-vs-parallel-pod",
        index: "01",
        label: "Delivery model",
        output: "Sequential build-then-market vs parallel build + GTM matrix",
      },
      {
        chapterId: "technical-foundation-seo-geo-wcag",
        index: "02",
        label: "Built-in discoverability",
        output: "WCAG 2.2, technical SEO, GEO, and event instrumentation",
      },
      {
        chapterId: "bofu-pages-outbound-and-cro",
        index: "03",
        label: "Acquisition engine",
        output: "BOFU pages, cold email infrastructure, CRO, and plain-English reporting",
      },
      {
        chapterId: "four-week-parallel-calendar",
        index: "04",
        label: "4-week calendar",
        output: "Copyable YAML sprint calendar for engineering and growth pods",
      },
      {
        chapterId: "launch-week-readiness-checklist",
        index: "05",
        label: "Launch gate",
        output: "Interactive Launch-Week Acquisition Readiness Checklist",
      },
    ],
  },
  chapters: [
    {
      id: "sequential-vs-parallel-pod",
      number: "01",
      title: "Close the 6-week handoff gap between code freeze and first customer",
      lead: "Shipping an MVP to zero distribution stalls early traction when marketing work starts only after production deployment",
      marginNote: {
        label: "Handoff tax",
        text: "Domain warm-up, search indexing, and BOFU content review take weeks on their own. Starting them after code freeze delays your first qualified pipeline by over a month.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Most early-stage launches stall in the same place. Engineering finishes the MVP, deploys to production, and hands a live URL to the founder or a separate marketing contractor. The growth team then discovers missing schema markup, broken heading hierarchy, uninstrumented signup forms, zero comparison pages, and cold outreach domains that still need three weeks of DNS authentication and warm-up.",
            "Running product engineering and growth from a single roadmap removes that six-week wait. Both pods work against the same staging environment, the same weekly milestones, and the same launch date so acquisition channels are live the day the product opens.",
          ],
        },
        {
          type: "matrix",
          leftTitle: "Sequential Build-Then-Market",
          rightTitle: "Parallel Build + GTM Pod",
          rows: [
            {
              left: "Engineering ships code freeze first; growth starts discovery and setup weeks later",
              right: "Engineering and growth pods run on one shared 4-week roadmap from Day 1",
            },
            {
              left: "Technical SEO, GEO formatting, and WCAG 2.2 accessibility get patched onto finished templates",
              right: "Semantic HTML, WCAG 2.2 checks, schema markup, and crawlability ship inside the initial build",
            },
            {
              left: "BOFU comparison and buyer-guide pages wait until after launch, delaying organic indexing",
              right: "High-intent BOFU pages publish alongside the core marketing site before launch week",
            },
            {
              left: "Cold email domains are purchased after launch, adding 2 to 3 weeks of DNS and warm-up delay",
              right: "Secondary sending domains configure SPF, DKIM, DMARC, and warm-up during Weeks 1 to 3",
            },
            {
              left: "Conversion friction on signup and booking flows surfaces only after paid or outbound traffic bounces",
              right: "CRO review, form validation, and funnel event tracking pass QA on staging before launch",
            },
            {
              left: "Founders piece together raw analytics exports and ad dashboards across disconnected vendors",
              right: "One weekly plain-English campaign and attribution report tracks visits, replies, calls, and signups",
            },
          ],
        },
      ],
    },
    {
      id: "technical-foundation-seo-geo-wcag",
      number: "02",
      title: "Build WCAG 2.2 accessibility, technical SEO, and GEO into the first commit",
      lead: "Accessibility, search crawling, and AI answer citation all rely on the same clean document structure",
      marginNote: {
        label: "Shared markup",
        text: "Screen readers, search engine bots, and generative answer engines parse semantic landmarks, heading order, and structured data identically.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Treating accessibility and search architecture as post-launch polish forces expensive template rewrites. When engineering builds components with clean semantic HTML from Week 1, every page satisfies assistive tools, search crawlers, and AI citation parsers at once.",
            "Include four concrete technical baselines in the engineering Definition of Done before any page moves to staging sign-off:",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "WCAG 2.2 AA accessibility checks",
                detail:
                  "Verify keyboard-only navigation, visible focus states, 4.5:1 text contrast, explicit form labels, descriptive alt text, and accessible dialog states on every core screen and conversion flow.",
              },
              {
                lead: "Technical SEO architecture",
                detail:
                  "Ship clean static or server-rendered HTML, unique title and meta description tags, canonical URLs, XML sitemaps, robots rules, compressed next-gen images with explicit dimensions, and fast Core Web Vitals.",
              },
              {
                lead: "GEO (Generative Engine Optimization) structure",
                detail:
                  "Lead key pages with direct, factual one-sentence answers, use clear H2/H3 question headings, include structured JSON-LD (Organization, SoftwareApplication, FAQPage where appropriate), and publish verifiable technical specifications that AI search engines can cite accurately.",
              },
              {
                lead: "Clean funnel instrumentation",
                detail:
                  "Capture UTM parameters at landing, persist first-touch and last-touch source fields through signup or booking submission, and fire conversion events only on confirmed server success rather than button clicks.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "bofu-pages-outbound-and-cro",
      number: "03",
      title: "Ship BOFU pages, cold email setup, CRO, and plain-English reporting together",
      lead: "Early users come from high-intent search, direct outbound conversations, and low-friction onboarding flows",
      marginNote: {
        label: "Realistic expectations",
        text: "Infrastructure creates repeatable shots on goal. Actual reply rates, traffic, and user counts depend on offer clarity, market demand, and list fit.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "An MVP rarely reaches its first 100 users from broad top-of-funnel blog posts. Early traction comes from buyers who already feel the problem today: prospects comparing alternatives, searching for implementation playbooks, or responding to targeted direct outreach.",
            "While engineering completes core product milestones, the growth pod ships four acquisition assets in parallel:",
          ],
          list: {
            items: [
              {
                lead: "BOFU comparison and buyer-guide pages",
                detail:
                  "Publish 3 to 5 bottom-of-funnel pages targeting exact buyer questions: alternative comparisons, build-vs-buy matrices, integration checklists, and migration playbooks. Each page links directly to a relevant signup or scope-call path.",
              },
              {
                lead: "Cold email outreach infrastructure",
                detail:
                  "Register secondary sending domains separate from your primary corporate domain, configure SPF, DKIM, DMARC, and custom tracking rules, run 14 to 21 days of gradual warm-up, verify every prospect email before sequencing, disable open-tracking pixels that hurt deliverability, and write short plain-text messages tied to a concrete trigger.",
              },
              {
                lead: "Pre-launch CRO (Conversion Rate Optimization)",
                detail:
                  "Audit the homepage hero, primary CTA, signup form, and booking calendar on both desktop and mobile viewports. Cut unnecessary form fields, clarify what happens right after submission, and test every error state and confirmation email.",
              },
              {
                lead: "Plain-English campaign and attribution reporting",
                detail:
                  "Deliver a concise weekly summary in plain language: which channels drove qualified visits, which outbound segments replied, where users dropped off in signup, what changed since last week, and the next two concrete experiments to run.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "four-week-parallel-calendar",
      number: "04",
      title: "Parallel Engineering + GTM 4-week launch calendar",
      lead: "One shared sprint schedule keeps code milestones and acquisition milestones locked to the same launch date",
      marginNote: {
        label: "Copyable template",
        text: "Drop this YAML calendar into your repo or project tracker before kickoff so engineering and growth owners share exact weekly exit gates.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Use the calendar below as a baseline for a 4-week MVP plus GTM launch. Each week pairs engineering deliverables with growth deliverables and ends with a shared verification gate on staging.",
          ],
        },
        {
          type: "artifact",
          filename: "parallel-launch-calendar.yaml",
          language: "yaml",
          code: `roadmap: parallel-engineering-and-gtm-launch
duration_weeks: 4
shared_cadence:
  staging_deploys: daily
  sync_review: weekly_friday

weeks:
  - week: 1
    theme: Foundation, Architecture, and Domain Setup
    engineering_pod:
      - Lock data model, auth flows, and core MVP user journeys
      - Configure semantic layout shell, WCAG 2.2 focus/contrast tokens, and CI checks
      - Implement canonical tags, sitemap generation, and UTM persistence helper
    growth_pod:
      - Define ICP segments, trigger criteria, and first 300 verified prospect contacts
      - Purchase secondary outbound domains and configure SPF, DKIM, and DMARC
      - Begin automated inbox warm-up and draft 3 to 5 BOFU page outlines
    shared_gate:
      - Staging URL live with working auth and clean crawlable marketing shell
      - Outbound domains passing DNS authentication checks

  - week: 2
    theme: Core Features, BOFU Pages, and Event Instrumentation
    engineering_pod:
      - Build primary MVP workflows and server-side validation
      - Wire confirmed-success conversion events for signup and booking endpoints
      - Add structured JSON-LD schema and direct-answer GEO summary blocks
    growth_pod:
      - Write and review BOFU comparison and buyer-guide pages
      - Draft plain-text outbound sequences with clear opt-out and reply-stop rules
      - Complete mobile and desktop CRO wireframe review of hero and signup flows
    shared_gate:
      - Core user journey testable end to end on staging
      - BOFU pages staged with verified internal links and clean Lighthouse checks

  - week: 3
    theme: QA Hardening, Accessibility Pass, and Outbound Readiness
    engineering_pod:
      - Run manual QA, security verification, and WCAG 2.2 AA accessibility pass
      - Resolve form edge cases, empty states, and transactional email delivery
      - Verify UTM and attribution fields flow cleanly into weekly reporting view
    growth_pod:
      - Finalize verified prospect list segmentation and run small-batch inbox placement tests
      - Publish BOFU pages and submit sitemap for early search and AI indexing
      - Set up plain-English weekly campaign and attribution report template
    shared_gate:
      - Zero critical QA or accessibility blockers on staging
      - Secondary domains warmed and ready for controlled daily send volume

  - week: 4
    theme: Production Cutover, Launch-Week Acquisition, and First Iteration
    engineering_pod:
      - Execute production deployment, DNS cutover, and SSL/monitoring checks
      - Triage real-user bug reports during the 14-day post-handover defect window
      - Ship rapid CRO micro-fixes based on first-week signup and activation recordings
    growth_pod:
      - Launch controlled cold email sequences and direct founder outreach to initial cohorts
      - Monitor search indexing, reply sentiment, and signup drop-off daily
      - Deliver Week 1 plain-English attribution report and Week 2 experiment backlog
    shared_gate:
      - Production live with active outbound, indexed BOFU pages, and verified attribution`,
        },
      ],
    },
    {
      id: "launch-week-readiness-checklist",
      number: "05",
      title: "Launch-Week Acquisition Readiness Checklist",
      lead: "Verify every technical, content, outbound, and reporting gate before announcing your MVP",
      marginNote: {
        label: "Go-live rule",
        text: "Do not open outbound sequences until signup, confirmation emails, and attribution logging pass an end-to-end test in production.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Walk through these eight checks 48 hours before launch day. Each item has a clear pass condition so engineering and growth can sign off together without guesswork.",
          ],
        },
        {
          type: "checklist",
          title: "Launch-Week Acquisition Readiness Checklist",
          items: [
            {
              id: "wcag-pass",
              task: "Complete WCAG 2.2 AA accessibility check on landing, signup, and core app flows",
              criteria: "Keyboard tab order, focus indicators, contrast ratios, form labels, and alt text pass manual and automated review.",
            },
            {
              id: "seo-geo-index",
              task: "Verify technical SEO and GEO markup in production HTML",
              criteria: "Canonical tags, XML sitemap, robots.txt, JSON-LD schema, and direct-answer summary blocks render server-side without JS errors.",
            },
            {
              id: "bofu-published",
              task: "Publish BOFU comparison and buyer-guide pages with live CTAs",
              criteria: "Every BOFU page loads cleanly on mobile and desktop and links to a tested signup or scope-call flow.",
            },
            {
              id: "outbound-auth",
              task: "Confirm secondary outbound domain authentication and warm-up",
              criteria: "SPF, DKIM, and DMARC pass inspection, warm-up has run for 14+ days, and open-tracking pixels are disabled.",
            },
            {
              id: "list-verified",
              task: "Verify initial prospect list and reply-stop rules",
              criteria: "Bounce-prone addresses are removed before send, and any prospect reply halts follow-up steps automatically.",
            },
            {
              id: "cro-flow-test",
              task: "Run live end-to-end CRO test on signup and booking forms",
              criteria: "Test submissions succeed on mobile and desktop, confirmation emails arrive in primary inbox, and error messages are clear.",
            },
            {
              id: "attribution-verified",
              task: "Confirm UTM capture and server-confirmed conversion events",
              criteria: "A test visit with UTM parameters records source, landing page, and confirmed signup accurately in the analytics log.",
            },
            {
              id: "weekly-report-ready",
              task: "Schedule the plain-English weekly campaign and attribution report",
              criteria: "Report owner, metrics definitions, and Friday review slot are assigned so Week 1 findings drive Week 2 changes.",
            },
          ],
        },
        {
          type: "callout",
          title: "Run product and GTM from one roadmap with DecBricks",
          body: "DecBricks ships your MVP through an Audit-Ready Build with a dedicated pod, daily staging builds, WCAG 2.2 accessibility checks, technical SEO and GEO architecture, and a 100% source and asset handover. Teams that want ongoing engineering, BOFU publishing, cold email ops, CRO iteration, and plain-English weekly attribution reporting after launch can pair it with an optional Continuous Ops & Growth Retainer. Book a 15-min Scope Call to map your launch window, or request an NDA and quick strategy brief first.",
        },
      ],
    },
  ],
  faqs: [
    {
      question: "Can cold email outreach start on launch day if we set up domains after the MVP is done?",
      answer:
        "No. Secondary sending domains need DNS authentication (SPF, DKIM, and DMARC) plus 14 to 21 days of gradual warm-up before sending live sequences. Starting domain setup in Week 1 of the engineering build is what allows controlled outreach to begin during launch week.",
    },
    {
      question: "Why bundle WCAG 2.2 accessibility with technical SEO and GEO during the build?",
      answer:
        "They share the same underlying HTML structure. Semantic landmarks, clear heading hierarchy, descriptive alt text, labeled controls, and server-rendered content make pages usable for assistive technologies while giving search crawlers and AI answer engines clean signals to index and cite.",
    },
    {
      question: "Does this playbook promise a specific number of users, traffic, or ROAS?",
      answer:
        "No. Acquisition volume, reply rates, organic rankings, and conversion rates depend on product-market fit, offer clarity, audience demand, and sales follow-up. Running engineering and GTM in parallel removes the 6-week setup lag and gives you verified infrastructure, BOFU pages, warmed outbound, CRO hygiene, and plain-English attribution reporting from Day 1.",
    },
    {
      question: "What happens after the initial Audit-Ready Build finishes?",
      answer:
        "On final payment, you receive 100% ownership of source code, infrastructure configurations, BOFU pages, and project assets, backed by a 14-day defect fix window against the signed specification. If you want ongoing feature iteration, SEO/GEO content publishing, CRO testing, and weekly campaign reporting, you can continue with an optional Continuous Ops & Growth Retainer.",
    },
  ],
  relatedSlugs: [
    "15-day-launch-sprint-vs-full-mvp-cost",
    "dev-agency-vs-freelancers-vs-productized-pod",
    "ai-workflow-and-rag-build-cost",
  ],
};
