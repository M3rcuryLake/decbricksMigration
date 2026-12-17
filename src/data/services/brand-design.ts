import type { ServiceCategory } from "./types";

const DESIGN_PHASES = [
  {
    step: "01",
    title: "Audit and direction",
    detail: "Review current product, audience, and constraints; commit to one clear visual direction.",
  },
  {
    step: "02",
    title: "Structure and flows",
    detail: "Information architecture, key user journeys, and low-friction screen hierarchy before polish.",
  },
  {
    step: "03",
    title: "High-fidelity system",
    detail: "Production screens, tokens, states, and responsive rules designed for real content lengths.",
  },
  {
    step: "04",
    title: "Developer-ready handover",
    detail: "Organized Figma libraries, CSS/JSON tokens, and direct pairing with engineering.",
  },
];

export const BRAND_DESIGN: ServiceCategory = {
  slug: "brand-and-product-design",
  index: "04",
  code: "DES-04",
  title: "Brand and product design",
  shortTitle: "Brand & design",
  tagline: "Distinctive identities, product UI, reusable design systems, and UX audits",
  summary:
    "Design that ships cleanly into production code. We pair brand clarity with practical interface craft — tokens, states, accessibility, and real copy — without templated AI aesthetics.",
  spotlightHighlights: [
    {
      title: "Designed for real browsers, not static slides",
      detail:
        "Every component accounts for responsive wrapping, keyboard focus, empty states, and dark/light token contrast.",
      meta: "Figma + production CSS",
    },
    {
      title: "One team across design and code",
      detail:
        "Our designers sit next to our engineers, eliminating handoff drift and unbuildable visual concepts.",
      meta: "Zero translation loss",
    },
    {
      title: "Anti-template craft",
      detail:
        "Deliberate typography, restrained hairlines, and honest copy tailored to your product instead of recycled SaaS clichés.",
      meta: "Custom systems",
    },
  ],
  phases: DESIGN_PHASES,
  services: [
    {
      slug: "brand-identity-design",
      categorySlug: "brand-and-product-design",
      code: "S4-BRAND",
      title: "Brand identity design",
      shortTitle: "Brand identity",
      tagline: "Logo, typography, color system, and practical brand guidelines",
      summary:
        "Build a recognizable visual identity that holds together across your product UI, marketing site, pitch decks, and social channels without falling apart the moment your team adds a new page.",
      stages: ["mvp", "scale"],
      engagementModel: "Fixed-scope identity sprint",
      typicalCadence: "3 to 5 weeks",
      stack: ["Figma", "SVG Mark Systems", "Type Pairing", "Color Tokens", "Brand Guidelines"],
      deliverables: [
        {
          index: "01",
          title: "Primary mark and wordmark suite",
          detail: "Scalable SVG marks tested from 16px favicons to wide hero lockups in light and dark modes.",
          artifact: "SVG / PNG asset kit",
        },
        {
          index: "02",
          title: "Typography and color architecture",
          detail: "Deliberate type pairing, neutral surface ramp, and accessible accent tokens (WCAG AA checked).",
          artifact: "Token spec + CSS vars",
        },
        {
          index: "03",
          title: "Real-world application frames",
          detail: "Identity applied across web hero, product header, social templates, and pitch deck slides.",
          artifact: "Applied templates",
        },
        {
          index: "04",
          title: "Concise brand guidelines",
          detail: "Practical usage rules, spacing, do/don't examples, and downloadable source files.",
          artifact: "Brand guide (Figma + PDF)",
        },
      ],
      fits: [
        "Startups launching publicly and moving beyond a placeholder wordmark",
        "Growing companies unifying a fragmented visual look across web and product",
        "Teams preparing for a website redesign or fundraise",
      ],
      notAFit: [
        "Packaging print runs for physical retail CPG shelves",
        "Crowd-sourced logo contests with dozens of shallow variations",
      ],
      phases: DESIGN_PHASES,
      faqs: [
        {
          question: "Do you design brand identities that also work inside dark-mode software?",
          answer:
            "Yes. We test every color ramp, mark, and type weight on both light and dark digital surfaces before finalizing.",
        },
        {
          question: "What files do we receive at the end?",
          answer:
            "Clean vector SVGs, font licensing notes, Figma token styles, CSS variable exports, and editable social/deck templates.",
        },
        {
          question: "Can this roll straight into a new website build?",
          answer:
            "Yes. Many teams pair Brand identity design directly with Custom website development so brand and site ship together.",
        },
      ],
      relatedSlugs: [
        "website-redesign",
        "design-systems-and-components",
        "custom-website-development",
      ],
    },
    {
      slug: "ui-ux-design",
      categorySlug: "brand-and-product-design",
      code: "DES-UX",
      title: "UI/UX design",
      shortTitle: "UI/UX design",
      tagline: "Wireframes, user flows, and high-fidelity interfaces for web and SaaS",
      summary:
        "Turn complex workflows into calm, readable interfaces. We map user tasks, resolve navigation clutter, and deliver production-ready screens covering every real state.",
      stages: ["mvp", "scale"],
      engagementModel: "Fixed-scope or ongoing sprint",
      typicalCadence: "3 to 6 weeks",
      stack: ["Figma", "Auto Layout", "Variables", "WCAG AA", "Responsive Specs"],
      deliverables: [
        {
          index: "01",
          title: "Information architecture and user flows",
          detail: "Task-first navigation maps and edge-case flows for onboarding, settings, billing, and core work.",
          artifact: "Flow diagrams",
        },
        {
          index: "02",
          title: "High-fidelity responsive screens",
          detail: "Desktop and mobile layouts with realistic data lengths, tables, and form validation states.",
          artifact: "Annotated Figma file",
        },
        {
          index: "03",
          title: "Interactive states and edge cases",
          detail: "Hover, focus, disabled, loading, empty, and error states specified for every control.",
          artifact: "State matrix",
        },
        {
          index: "04",
          title: "Engineering handoff notes",
          detail: "Clear spacing rules, token references, and async walkthroughs for developers.",
          artifact: "Dev-ready specs",
        },
      ],
      fits: [
        "SaaS teams shipping a new product module or reworking a clunky core screen",
        "Founders turning a rough spec into clear screens before hiring engineers",
        "Internal tools that teams struggle to navigate daily",
      ],
      notAFit: [
        "Pure graphic illustration or 3D animation projects",
        "Visual skins that cannot touch broken underlying workflows",
      ],
      phases: DESIGN_PHASES,
      faqs: [
        {
          question: "How do you avoid pretty designs that break with real data?",
          answer:
            "We design with realistic long names, empty lists, dense tables, and narrow viewports from the first wireframe.",
        },
        {
          question: "Can you collaborate directly with our engineers?",
          answer:
            "Yes. We review technical constraints early and join implementation reviews so the shipped UI matches the design.",
        },
        {
          question: "Do you write realistic microcopy or use lorem ipsum?",
          answer:
            "Never lorem ipsum. We draft clear labels, empty-state prompts, and error messages as part of the UI pass.",
        },
      ],
      relatedSlugs: [
        "design-systems-and-components",
        "interactive-prototyping",
        "web-application-development",
      ],
    },
    {
      slug: "design-systems-and-components",
      categorySlug: "brand-and-product-design",
      code: "DES-SYS",
      title: "Design systems and components",
      shortTitle: "Design systems",
      tagline: "Reusable Figma libraries and coded component kits that stay in sync",
      summary:
        "Stop rebuilding buttons, tables, and dialogs on every feature. We build a right-sized token and component system in Figma and code so your team ships faster with visual consistency.",
      stages: ["scale"],
      engagementModel: "Fixed-scope system build",
      typicalCadence: "4 to 8 weeks",
      stack: ["Figma Variables", "CSS Tokens", "Tailwind CSS", "TypeScript", "Accessibility"],
      deliverables: [
        {
          index: "01",
          title: "Semantic token architecture",
          detail: "Color, typography, spacing, radius, and motion tokens shared cleanly between Figma and CSS.",
          artifact: "Token JSON + CSS file",
        },
        {
          index: "02",
          title: "Core Figma component library",
          detail: "Auto-layout primitives (buttons, inputs, tables, dialogs, tabs, navigation) with clear variants.",
          artifact: "Published Figma library",
        },
        {
          index: "03",
          title: "Accessible coded components",
          detail: "Production components matching your stack (Astro, React, or Tailwind) with keyboard & ARIA support.",
          artifact: "Coded UI package",
        },
        {
          index: "04",
          title: "Usage rules and contribution guide",
          detail: "Concise documentation showing when to compose existing primitives vs when to add a new one.",
          artifact: "Component docs",
        },
      ],
      fits: [
        "Product teams where every new screen looks slightly different from the last",
        "Organizations maintaining multiple apps or marketing + product surfaces",
        "Engineering teams tired of one-off CSS overrides and inconsistent states",
      ],
      notAFit: [
        "Pre-PMF startups with three screens that just need a clean UI kit first",
        "Over-engineered 200-component libraries nobody maintains",
      ],
      phases: DESIGN_PHASES,
      faqs: [
        {
          question: "How many components should a first design system include?",
          answer:
            "Usually 18 to 30 real primitives that cover 90% of your screens — right-sized so your team actually adopts and maintains it.",
        },
        {
          question: "Do you support both light and dark modes in the token layer?",
          answer:
            "Yes. Semantic surface and ink tokens let both modes work cleanly without per-component overrides.",
        },
        {
          question: "Can you build on top of Tailwind or headless primitives we already use?",
          answer:
            "Yes. We align directly with your existing styling and accessibility layer instead of introducing a conflicting second system.",
        },
      ],
      relatedSlugs: [
        "ui-ux-design",
        "brand-identity-design",
        "web-application-development",
      ],
    },
    {
      slug: "website-redesign",
      categorySlug: "brand-and-product-design",
      code: "DES-RED",
      title: "Website redesign",
      shortTitle: "Website redesign",
      tagline: "Conversion-focused visual, copy, and UX overhaul for existing sites",
      summary:
        "Upgrade an outdated or generic marketing site into a sharp, credible product showcase — keeping working SEO equity while clarifying positioning, visual hierarchy, and buyer paths.",
      stages: ["scale", "growth"],
      engagementModel: "Design + optional build",
      typicalCadence: "3 to 6 weeks",
      stack: ["Figma", "Copywriting", "Astro / Next.js", "Responsive UX", "Redirect Mapping"],
      deliverables: [
        {
          index: "01",
          title: "Current-site teardown",
          detail: "Honest audit of messaging gaps, layout clutter, mobile friction, and weak calls to action.",
          artifact: "Redesign brief",
        },
        {
          index: "02",
          title: "Refined page hierarchy and copy",
          detail: "Plain, specific headlines and structured section flow tailored to how buyers evaluate you.",
          artifact: "Wireframe + copy deck",
        },
        {
          index: "03",
          title: "High-fidelity desktop and mobile screens",
          detail: "Complete visual system across homepage, key service/product pages, and contact/booking flows.",
          artifact: "Production Figma designs",
        },
        {
          index: "04",
          title: "Optional full engineering build",
          detail: "Clean migration to Astro or Next.js with 301 redirect preservation and speed optimization.",
          artifact: "Live redesigned site",
        },
      ],
      fits: [
        "Established businesses whose website no longer reflects the quality of their actual work",
        "SaaS sites that look generic or AI-templated and fail to explain what the product does",
        "Teams unifying scattered landing pages under one clear architecture",
      ],
      notAFit: [
        "Minor color tweaks on a page that actually needs a brand or positioning rethink",
        "Sites looking for gimmick-heavy 3D effects over clarity and speed",
      ],
      phases: DESIGN_PHASES,
      faqs: [
        {
          question: "Will a redesign hurt our existing Google rankings?",
          answer:
            "Not when handled carefully. We audit top-performing URLs, preserve heading structure and metadata, and map 301 redirects for any changed slugs.",
        },
        {
          question: "Can we hire you for redesign only, or design plus development?",
          answer:
            "Either. Most clients run design and Astro/Next.js development together so nothing is lost in handoff, but design-only engagements work cleanly too.",
        },
        {
          question: "Do you help rewrite unclear page copy?",
          answer:
            "Yes. Layout and copy are inseparable — we tighten headlines, value props, and CTAs so every section has one clear job.",
        },
      ],
      relatedSlugs: [
        "custom-website-development",
        "conversion-rate-optimization",
        "brand-identity-design",
      ],
    },
    {
      slug: "interactive-prototyping",
      categorySlug: "brand-and-product-design",
      code: "DES-PRO",
      title: "Interactive prototyping",
      shortTitle: "Interactive prototypes",
      tagline: "Clickable Figma or coded prototypes for user validation and pitching",
      summary:
        "Put a realistic, clickable version of your product in front of customers, stakeholders, or investors in days — so you validate workflows and win alignment before paying for full engineering.",
      stages: ["mvp"],
      engagementModel: "1 to 2 week fixed sprint",
      typicalCadence: "1 to 2 weeks",
      stack: ["Figma Prototypes", "HTML / CSS / JS", "Astro", "User Testing Scripts"],
      deliverables: [
        {
          index: "01",
          title: "Core journey storyboard",
          detail: "Focused 6 to 12 screen narrative covering the hero workflow and key decision moments.",
          artifact: "Journey script",
        },
        {
          index: "02",
          title: "Clickable high-fidelity prototype",
          detail: "Interactive Figma or live browser URL with realistic states, transitions, and plausible data.",
          artifact: "Shareable prototype URL",
        },
        {
          index: "03",
          title: "Validation feedback summary",
          detail: "Optional synthesis of 5 to 8 customer walkthroughs with concrete changes before engineering.",
          artifact: "Findings & next steps",
        },
      ],
      fits: [
        "Founders pitching a new concept to design partners or investors",
        "Product managers testing a complex workflow change before committing sprint capacity",
        "Teams aligning internal stakeholders around a tangible screen instead of a 20-page PRD",
      ],
      notAFit: [
        "Production software handling live customer accounts or payments (see MVP development)",
        "Static moodboards with no user interaction",
      ],
      phases: DESIGN_PHASES,
      faqs: [
        {
          question: "Figma prototype or coded browser prototype — which is better?",
          answer:
            "Figma is fast for standard screen flows; a lightweight coded HTML/Astro prototype shines when realistic typing, filtering, or responsive behavior matters.",
        },
        {
          question: "Can our engineers reuse the prototype later?",
          answer:
            "Yes. The flows, tokens, and visual specs feed directly into MVP or web application development.",
        },
        {
          question: "How fast can you deliver a prototype?",
          answer:
            "A focused single-workflow prototype typically ships in 5 to 10 business days.",
        },
      ],
      relatedSlugs: [
        "mvp-development",
        "ui-ux-design",
        "ai-prototyping-and-poc",
      ],
    },
    {
      slug: "ux-and-usability-audits",
      categorySlug: "brand-and-product-design",
      code: "DES-AUD",
      title: "UX and usability audits",
      shortTitle: "UX audits",
      tagline: "Friction teardown and prioritized, actionable fixes for live products",
      summary:
        "Identify exactly where users hesitate, drop off, or misclick in your live app or site. We deliver an annotated teardown ranked by impact and effort — plus optional redesign of the top bottlenecks.",
      stages: ["rescue", "scale", "growth"],
      engagementModel: "1 to 2 week audit sprint",
      typicalCadence: "1 to 2 weeks",
      stack: ["Heuristic Review", "WCAG Accessibility", "Mobile Ergonomics", "Figma Redlines"],
      deliverables: [
        {
          index: "01",
          title: "End-to-end flow teardown",
          detail: "Annotated screenshots across onboarding, core tasks, navigation, forms, and mobile viewports.",
          artifact: "Annotated audit deck",
        },
        {
          index: "02",
          title: "Prioritized remediation ledger",
          detail: "Every finding ranked by user severity and engineering effort so your team fixes high-leverage items first.",
          artifact: "Ranked fix backlog",
        },
        {
          index: "03",
          title: "Accessibility and contrast check",
          detail: "Keyboard navigation, focus states, heading landmarks, and contrast ratios verified against WCAG AA.",
          artifact: "A11y checklist",
        },
        {
          index: "04",
          title: "Before/after redline mockups",
          detail: "Concrete redesigned layouts for the top 3 to 5 highest-friction screens.",
          artifact: "Figma fix frames",
        },
      ],
      fits: [
        "Products with healthy traffic or signups that stall during onboarding or checkout",
        "Engineering-led teams wanting an objective senior design review before a major launch",
        "Sites failing basic accessibility or mobile usability checks",
      ],
      notAFit: [
        "Teams looking for a full ground-up rebrand instead of targeted fixes",
        "Products not yet built or testable",
      ],
      phases: DESIGN_PHASES,
      faqs: [
        {
          question: "Do you just hand over a list of complaints, or actual fixes?",
          answer:
            "Actual fixes. Every issue comes with a concrete recommendation, and the top bottlenecks include redesigned Figma frames your engineers can build immediately.",
        },
        {
          question: "How much of our team's time does an audit take?",
          answer:
            "One 30-minute kickoff for context and staging access, plus a 45-minute walkthrough at handover.",
        },
        {
          question: "Can your team implement the audit fixes too?",
          answer:
            "Yes. Many teams pair a 1-week UX audit with a 2-week engineering polish sprint to ship every fix cleanly.",
        },
      ],
      relatedSlugs: [
        "conversion-rate-optimization",
        "website-redesign",
        "legacy-code-rescue-and-refactoring",
      ],
    },
  ],
};
