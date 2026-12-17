import type { ServiceCategory } from "./types";

const AI_PHASES = [
  {
    step: "01",
    title: "Workflow and data audit",
    detail: "Map inputs, permissions, failure modes, and where human review must stay in the loop.",
  },
  {
    step: "02",
    title: "Evaluation and guardrails",
    detail: "Golden test cases, prompt/schema validation, rate caps, and fallback paths before launch.",
  },
  {
    step: "03",
    title: "Production integration",
    detail: "Connect workflows or model APIs to your real CRM, docs, or app backend with audit logs.",
  },
  {
    step: "04",
    title: "Runbooks and handover",
    detail: "Cost monitoring, prompt versioning, and operational docs so your team can steer it safely.",
  },
];

export const AI_AUTOMATION: ServiceCategory = {
  slug: "ai-and-workflow-automation",
  index: "03",
  code: "AI-03",
  title: "AI and workflow automation",
  shortTitle: "AI & automation",
  tagline: "Practical automations, internal agents, RAG search, and LLM integrations",
  summary:
    "Remove repetitive operational bottlenecks with observable workflows and grounded AI systems — engineered with clear permissions, audit trails, and human fallback instead of brittle prompt demos.",
  spotlightHighlights: [
    {
      title: "Built for real ops, not demo videos",
      detail:
        "Every workflow has structured schemas, retry queues, and explicit human-in-the-loop checkpoints where mistakes would be costly.",
      meta: "Observable & auditable",
    },
    {
      title: "Your data boundaries respected",
      detail:
        "We deploy against your own API keys, vector stores, and cloud accounts with zero training on your private documents.",
      meta: "Zero data lock-in",
    },
    {
      title: "Right-sized tooling",
      detail:
        "We use n8n or Make when visual ops speed wins, and typed Node/Python services when reliability or complex auth demands code.",
      meta: "n8n, Make, TypeScript, Python",
    },
  ],
  phases: AI_PHASES,
  services: [
    {
      slug: "ai-workflow-automation",
      categorySlug: "ai-and-workflow-automation",
      code: "S3-AUTO",
      title: "AI workflow automation",
      shortTitle: "AI workflows",
      tagline: "n8n, Make, and custom internal automations that replace manual busywork",
      summary:
        "Automate intake triage, document extraction, status summaries, and cross-tool handoffs with reliable workflows that log every run and alert your team on exceptions.",
      stages: ["scale", "growth"],
      engagementModel: "Fixed-scope workflow sprint",
      typicalCadence: "2 to 4 weeks",
      stack: ["n8n", "Make", "TypeScript", "OpenAI / Gemini / Claude", "Webhooks", "Slack"],
      deliverables: [
        {
          index: "01",
          title: "Process map and trigger spec",
          detail: "Documented trigger conditions, data transformations, and edge-case rules before building.",
          artifact: "Workflow blueprint",
        },
        {
          index: "02",
          title: "Production automation pipelines",
          detail: "Self-hosted n8n, Make scenarios, or custom webhook workers wired to your tools.",
          artifact: "Live automation flows",
        },
        {
          index: "03",
          title: "Error handling and alert channel",
          detail: "Structured retries, schema checks, and Slack or email alerts when an input fails validation.",
          artifact: "Failure & retry hooks",
        },
        {
          index: "04",
          title: "Operator runbook",
          detail: "Plain-English guide showing how to pause, replay, or update prompts and credentials.",
          artifact: "Ops documentation",
        },
      ],
      fits: [
        "Ops teams spending hours every week copying, summarizing, or classifying inbound work",
        "Businesses running scattered Make or Zapier zaps that need consolidation and reliability",
        "Teams that want self-hosted n8n under their own cloud control",
      ],
      notAFit: [
        "Fully autonomous financial or legal sign-offs with zero human review",
        "Unstructured processes where the team itself has not agreed on the rules yet",
      ],
      phases: AI_PHASES,
      faqs: [
        {
          question: "Should we use n8n, Make, or custom code?",
          answer:
            "We pick based on volume and maintenance. Visual ops teams love self-hosted n8n or Make; high-volume or strict-security flows belong in typed Node or Python workers.",
        },
        {
          question: "What stops an LLM step from breaking downstream tools?",
          answer:
            "We enforce strict JSON schema outputs, validation gates, and confidence fallbacks that route uncertain items to a human queue.",
        },
        {
          question: "Can we self-host n8n on our own infrastructure?",
          answer:
            "Yes. We deploy and secure n8n on your cloud account with backups and scoped credentials.",
        },
      ],
      relatedSlugs: [
        "crm-and-ops-automation",
        "ai-agents-and-assistants",
        "api-and-third-party-integrations",
      ],
    },
    {
      slug: "ai-agents-and-assistants",
      categorySlug: "ai-and-workflow-automation",
      code: "AI-AGT",
      title: "AI agents and assistants",
      shortTitle: "AI agents",
      tagline: "Scoped support, intake, booking, and internal operations assistants",
      summary:
        "Deploy grounded assistants that answer routine questions, qualify inbound inquiries, book meetings, or trigger approved internal actions — with strict tool permissions and clean human handoff.",
      stages: ["mvp", "scale"],
      engagementModel: "Fixed-scope build",
      typicalCadence: "3 to 6 weeks",
      stack: ["TypeScript", "Python", "Tool Calling", "Cal.com / CRM APIs", "Evals", "Guardrails"],
      deliverables: [
        {
          index: "01",
          title: "Scoped agent contract and tools",
          detail: "Explicit list of allowed read/write tools, escalation triggers, and refusal boundaries.",
          artifact: "Agent specification",
        },
        {
          index: "02",
          title: "Grounded assistant with human handoff",
          detail: "Web widget, Slack bot, or email/WhatsApp assistant that escalates cleanly with full transcript context.",
          artifact: "Deployed assistant",
        },
        {
          index: "03",
          title: "Evaluation suite and logging",
          detail: "Automated test cases checking accuracy, tone, and hallucination resistance before each change.",
          artifact: "Eval harness + logs",
        },
        {
          index: "04",
          title: "Cost and rate-limit controls",
          detail: "Per-session caps, token budgets, and prompt-injection defenses built into the server layer.",
          artifact: "Guardrail configuration",
        },
      ],
      fits: [
        "Support or intake teams answering the same policy, pricing, or scheduling questions daily",
        "Internal teams needing a Slack assistant to query approved docs or ticket queues",
        "Service businesses pairing qualification with instant calendar booking",
      ],
      notAFit: [
        "Unconstrained autonomous agents with unrestricted write access to production databases",
        "Medical, legal, or regulated financial advice bots",
      ],
      phases: AI_PHASES,
      faqs: [
        {
          question: "How do you prevent the assistant from making up answers?",
          answer:
            "We ground every response in approved source documents, constrain tool calls to typed schemas, and instruct the assistant to escalate whenever evidence is missing.",
        },
        {
          question: "Can it hand off a conversation to a real person?",
          answer:
            "Yes. Escalation to email, Slack, or your helpdesk with a concise summary is a first-class requirement in every agent we ship.",
        },
        {
          question: "Which model providers do you support?",
          answer:
            "We stay model-agnostic across OpenAI, Anthropic, and Google Gemini so you can pick the best latency, privacy, and cost profile.",
        },
      ],
      relatedSlugs: [
        "rag-and-knowledge-base-systems",
        "ai-workflow-automation",
        "online-booking-and-scheduling",
      ],
    },
    {
      slug: "rag-and-knowledge-base-systems",
      categorySlug: "ai-and-workflow-automation",
      code: "AI-RAG",
      title: "RAG and knowledge base systems",
      shortTitle: "RAG & knowledge search",
      tagline: "Cited internal search over company docs, SOPs, tickets, and product manuals",
      summary:
        "Give your team or customers fast, cited answers across Notion, Google Drive, PDFs, and help docs — with hybrid search, permission filtering, and incremental re-indexing.",
      stages: ["scale"],
      engagementModel: "Fixed-scope build",
      typicalCadence: "3 to 6 weeks",
      stack: ["PostgreSQL pgvector", "Hybrid Search", "TypeScript", "Python", "Doc Ingestion", "Citations"],
      deliverables: [
        {
          index: "01",
          title: "Ingestion and chunking pipeline",
          detail: "Clean parsing for PDFs, Markdown, Notion, or Drive docs with metadata preservation and incremental sync.",
          artifact: "Automated indexer",
        },
        {
          index: "02",
          title: "Hybrid retrieval and reranking",
          detail: "Combined keyword + semantic search with document-level permission checks so users only see what they should.",
          artifact: "Retrieval API",
        },
        {
          index: "03",
          title: "Cited answer interface",
          detail: "Fast search UI returning inline source links and exact passages so readers can verify every answer.",
          artifact: "Search web UI / Slack bot",
        },
        {
          index: "04",
          title: "Retrieval accuracy benchmark",
          detail: "Test set of real team questions measuring recall and citation accuracy before launch.",
          artifact: "Eval report",
        },
      ],
      fits: [
        "Growing companies whose SOPs, onboarding docs, and past decisions are buried across tools",
        "Support teams needing instant cited answers from large technical manuals",
        "Product teams adding grounded documentation search inside their app",
      ],
      notAFit: [
        "Small workspaces with 10 clean pages where standard full-text search already works",
        "Environments where source documents are completely unmaintained or contradictory",
      ],
      phases: AI_PHASES,
      faqs: [
        {
          question: "Does it respect who is allowed to see which documents?",
          answer:
            "Yes. We attach source permissions as metadata filters at retrieval time so restricted HR or finance docs never leak into general answers.",
        },
        {
          question: "How do updates to our docs stay fresh?",
          answer:
            "Webhooks or scheduled incremental sync jobs re-index only changed files instead of rebuilding the whole store.",
        },
        {
          question: "Do we need a separate vector database vendor?",
          answer:
            "Not always. PostgreSQL with pgvector handles most company knowledge bases cleanly inside your existing database footprint.",
        },
      ],
      relatedSlugs: [
        "ai-agents-and-assistants",
        "ai-integration-for-existing-apps",
        "ai-prototyping-and-poc",
      ],
    },
    {
      slug: "ai-prototyping-and-poc",
      categorySlug: "ai-and-workflow-automation",
      code: "AI-POC",
      title: "AI prototyping and POC",
      shortTitle: "AI prototyping & POC",
      tagline: "Fast technical validation on your real data before committing to a full build",
      summary:
        "Test whether an LLM, vision, or voice feature actually works on your messy real-world inputs in two weeks — complete with accuracy notes, latency benchmarks, and unit-cost projections.",
      stages: ["mvp", "scale"],
      engagementModel: "2-week fixed sprint",
      typicalCadence: "1 to 2 weeks",
      stack: ["TypeScript", "Python", "Eval Harness", "OpenAI / Gemini / Claude", "Real Sample Data"],
      deliverables: [
        {
          index: "01",
          title: "Working vertical slice prototype",
          detail: "Runnable prototype wired to real sample inputs — not hand-picked cherry prompts.",
          artifact: "Runnable POC repo",
        },
        {
          index: "02",
          title: "Accuracy and failure-mode report",
          detail: "Honest breakdown of where the model succeeds, where it hallucinates, and what guardrails are needed.",
          artifact: "Eval scorecard",
        },
        {
          index: "03",
          title: "Latency and token cost model",
          detail: "Projected per-request cost and p95 latency at your expected traffic volume.",
          artifact: "Cost & latency sheet",
        },
        {
          index: "04",
          title: "Go / no-go architecture recommendation",
          detail: "Clear path to production if viable — or an honest recommendation to use simpler deterministic code.",
          artifact: "Architecture memo",
        },
      ],
      fits: [
        "Product leaders deciding whether an AI feature is reliable enough for customers",
        "Founders validating document parsing, classification, or voice workflows before funding a full build",
        "Teams comparing model providers on their own domain data",
      ],
      notAFit: [
        "Training foundation models from scratch",
        "Slide-deck hype pieces with no runnable evaluation",
      ],
      phases: AI_PHASES,
      faqs: [
        {
          question: "What if the POC shows AI is not the right tool?",
          answer:
            "That is a successful POC. Saving months of engineering on an unreliable workflow and recommending deterministic code instead is the whole point.",
        },
        {
          question: "Can the POC code evolve into production?",
          answer:
            "Yes. We write the prototype cleanly in TypeScript or Python so viable evals and adapters carry directly into the production build.",
        },
        {
          question: "What do you need from us to start?",
          answer:
            "A representative sample of 30 to 100 real inputs (anonymized if needed) and clear examples of what a good output looks like.",
        },
      ],
      relatedSlugs: [
        "ai-integration-for-existing-apps",
        "rag-and-knowledge-base-systems",
        "interactive-prototyping",
      ],
    },
    {
      slug: "crm-and-ops-automation",
      categorySlug: "ai-and-workflow-automation",
      code: "OPS-AUTO",
      title: "CRM and ops automation",
      shortTitle: "CRM & ops automation",
      tagline: "Lead routing, invoicing, onboarding, and follow-up flows that run on time",
      summary:
        "Eliminate dropped leads and manual back-office handoffs by connecting your forms, CRM, billing, Slack, and project tools into one clean, documented operational pipeline.",
      stages: ["scale", "growth"],
      engagementModel: "Fixed-scope ops sprint",
      typicalCadence: "2 to 4 weeks",
      stack: ["HubSpot", "Pipedrive", "Stripe", "n8n / Make", "Slack", "Webhooks"],
      deliverables: [
        {
          index: "01",
          title: "Lead routing and enrichment flow",
          detail: "Instant form-to-CRM sync, deduplication, owner assignment, and Slack notifications.",
          artifact: "Routing pipeline",
        },
        {
          index: "02",
          title: "Billing and onboarding triggers",
          detail: "Signed deal or paid invoice automatically provisions workspaces, folders, or kick-off tasks.",
          artifact: "Onboarding automation",
        },
        {
          index: "03",
          title: "Follow-up and SLA reminders",
          detail: "Stale-deal alerts and structured task reminders so prospects do not go cold quietly.",
          artifact: "SLA alert rules",
        },
        {
          index: "04",
          title: "Clean data hygiene and docs",
          detail: "Standardized property naming, validation rules, and a visual map of every active workflow.",
          artifact: "Ops diagram + runbook",
        },
      ],
      fits: [
        "Sales and ops teams losing hours to manual CRM entry and invoice chasing",
        "Agencies and B2B teams scaling past founder-led inbox management",
        "Businesses with messy legacy automations that create duplicate contacts",
      ],
      notAFit: [
        "Enterprise SAP/Oracle ERP implementations requiring certified systems integrators",
        "Teams without an active CRM or defined sales/onboarding stages",
      ],
      phases: AI_PHASES,
      faqs: [
        {
          question: "Which CRMs do you work with?",
          answer:
            "Most frequently HubSpot, Pipedrive, Attio, Close, and Airtable — plus custom Postgres-backed CRMs via webhooks.",
        },
        {
          question: "Will automations break if our team edits CRM fields?",
          answer:
            "We document field dependencies clearly, use stable internal IDs instead of display labels, and add failure alerts if a schema changes.",
        },
        {
          question: "Can you clean up existing duplicate records first?",
          answer:
            "Yes. We include a deduplication and property-hygiene pass before wiring new automated triggers.",
        },
      ],
      relatedSlugs: [
        "crm-and-lead-nurture-setup",
        "ai-workflow-automation",
        "api-and-third-party-integrations",
      ],
    },
    {
      slug: "ai-integration-for-existing-apps",
      categorySlug: "ai-and-workflow-automation",
      code: "AI-INT",
      title: "AI integration for existing apps",
      shortTitle: "AI app integration",
      tagline: "Add streaming LLM, voice, or vision capabilities directly into your SaaS",
      summary:
        "Embed practical AI features inside your existing web or mobile product — streaming summaries, structured extraction, semantic search, or voice/vision helpers with proper tenant isolation and cost controls.",
      stages: ["scale"],
      engagementModel: "Phased milestone",
      typicalCadence: "3 to 6 weeks",
      stack: ["TypeScript", "SSE Streaming", "Structured Outputs", "Vision / Voice APIs", "Rate Limits"],
      deliverables: [
        {
          index: "01",
          title: "Server-side AI proxy and streaming API",
          detail: "Typed backend endpoints keeping API keys off the client, with SSE streaming and graceful cancellation.",
          artifact: "Streaming API module",
        },
        {
          index: "02",
          title: "Product-native UI integration",
          detail: "Inline UX that fits your existing design system — zero bolted-on generic chatbot bubbles unless appropriate.",
          artifact: "Integrated UI components",
        },
        {
          index: "03",
          title: "Per-tenant quotas and observability",
          detail: "Usage metering, rate limits, latency logging, and cost attribution per workspace or user.",
          artifact: "Metering & telemetry",
        },
        {
          index: "04",
          title: "Prompt versioning and regression checks",
          detail: "Versioned prompts and automated schema checks integrated into your existing CI pipeline.",
          artifact: "CI eval checks",
        },
      ],
      fits: [
        "Existing SaaS products adding document extraction, drafting, or smart search",
        "Teams whose first AI feature prototype hits rate limits, leaks keys, or feels sluggish",
        "Products needing voice transcription or image classification inside current workflows",
      ],
      notAFit: [
        "Bolting an arbitrary chat widget onto an app where users do not need one",
        "Unverified medical or legal decision automation",
      ],
      phases: AI_PHASES,
      faqs: [
        {
          question: "How do you keep AI API costs predictable as usage grows?",
          answer:
            "We implement per-tenant rate limits, response caching where safe, right-sized model routing (fast models for simple tasks), and token usage logs.",
        },
        {
          question: "Can you integrate into our existing Node, Python, or Next.js backend?",
          answer:
            "Yes. We build directly inside your current repository and conventions rather than forcing a separate stack.",
        },
        {
          question: "How is user privacy handled?",
          answer:
            "We configure zero-data-retention enterprise API tiers where required, strip unnecessary PII before model calls, and scope retrieval strictly to the caller's tenant.",
        },
      ],
      relatedSlugs: [
        "ai-prototyping-and-poc",
        "rag-and-knowledge-base-systems",
        "web-application-development",
      ],
    },
  ],
};
