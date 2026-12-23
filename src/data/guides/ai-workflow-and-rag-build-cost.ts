import type { GuideDocument } from "./types";

export const aiWorkflowAndRagBuildGuide: GuideDocument = {
  slug: "ai-workflow-and-rag-build-cost",
  code: "G-06",
  title: "AI workflows vs RAG systems",
  summary:
    "A single CRM or operations AI workflow fits a 15-day frozen-scope Launch Sprint with a defined trigger, prompt and tool step, human approval fallback, logging, and Compliance Assessments, while tenant-scoped RAG knowledge search or multi-agent systems require a 3 to 6 week Audit-Ready Build delivered by a 2 to 5 person pod with scoped RBAC, secret scanning, a CycloneDX SBOM, and a 10-item Compliance Evidence Pack.",
  topic: "AI architecture scoping",
  updated: "2026-12-23",
  readingMinutes: 8,
  author: "Ankit Mukherjee",
  authorRole: "Engineering Lead",
  schematic: {
    caption:
      "Five architectural gates that separate a 15-day single-workflow sprint from a 3 to 6 week RAG or multi-agent build",
    nodes: [
      {
        chapterId: "workflow-vs-rag-matrix",
        index: "01",
        label: "Track comparison",
        output: "Side-by-side scope, pod structure, and verification matrix",
      },
      {
        chapterId: "single-workflow-sprint",
        index: "02",
        label: "15-day workflow sprint",
        output: "Trigger, prompt/tool step, human fallback, logging, and QA",
      },
      {
        chapterId: "rag-multi-agent-build",
        index: "03",
        label: "3 to 6 week AI build",
        output: "Tenant-scoped RAG, RBAC, secret scanning, SBOM, and evidence pack",
      },
      {
        chapterId: "ai-scope-specification",
        index: "04",
        label: "Scope specification",
        output: "Copyable YAML spec for workflow and RAG boundaries",
      },
      {
        chapterId: "ai-build-readiness-checklist",
        index: "05",
        label: "Readiness checklist",
        output: "Pre-kickoff engineering checks and scope call path",
      },
    ],
  },
  chapters: [
    {
      id: "workflow-vs-rag-matrix",
      number: "01",
      title: "Match your AI architecture to the right delivery track",
      lead: "Data retrieval boundaries, tool permissions, and audit documentation decide whether your build fits 15 days or requires 3 to 6 weeks",
      marginNote: {
        label: "Scoping rule",
        text: "Choose a 15-day Launch Sprint when one event triggers one bounded prompt and tool action. Move to a 3 to 6 week Audit-Ready Build as soon as multiple tenants, vector retrieval, or multi-step agent handoffs enter the spec.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Teams often group every AI feature under one label, even when the underlying engineering risk is completely different. Routing an inbound support ticket through a single model call with a human review queue has a small failure surface. Indexing private customer documents across workspaces and letting agents query or write across internal APIs has a much wider security and evaluation surface.",
            "Compare both tracks across architecture, staffing, security verification, and handover deliverables before locking your release schedule.",
          ],
        },
        {
          type: "matrix",
          leftTitle: "Single CRM or Ops Workflow (15-Day Launch Sprint)",
          rightTitle: "RAG Knowledge Search or Multi-Agent Build (3 to 6 Week Audit-Ready Build)",
          rows: [
            {
              left: "15 calendar days on a strictly frozen scope signed before Day 1",
              right: "3 to 6 weeks across staged milestones with daily staging builds",
            },
            {
              left: "Focused execution team aligned to one written workflow specification",
              right: "Dedicated 2 to 5 person pod led by an Executive PM and Project Lead",
            },
            {
              left: "One trigger (webhook, form, or schedule), one structured prompt and tool step, and a deterministic schema",
              right: "Document ingestion pipelines, tenant-scoped vector retrieval, and multi-agent routing with explicit state boundaries",
            },
            {
              left: "Human approval fallback queue before external writes or customer-facing replies",
              right: "Scoped RBAC per workspace and role, tool-level permission guards, and automated fallback policies",
            },
            {
              left: "Structured run logging for inputs, outputs, latency, and error traces",
              right: "Secret scanning in CI, CycloneDX SBOM generation, retrieval audit trails, and prompt-boundary testing",
            },
            {
              left: "Manual QA, security review, and Compliance Assessments against baseline posture",
              right: "Pre-Delivery Security Verification plus a 10-item Compliance Evidence Pack mapped to audit controls",
            },
            {
              left: "14-day defect fix window against the signed specification after handover",
              right: "14-day defect fix window plus 100% handover of source repositories, infrastructure code, and assets",
            },
          ],
        },
      ],
    },
    {
      id: "single-workflow-sprint",
      number: "02",
      title: "What fits inside a 15-day frozen-scope AI workflow sprint",
      lead: "A single CRM or operations workflow ships in 15 days when every input, output schema, and fallback rule is fixed before kickoff",
      marginNote: {
        label: "Why human fallback matters",
        text: "Routing low-confidence outputs to a human approval queue prevents silent data corruption inside your CRM or ticketing database.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "A 15-day Launch Sprint is built for one repeatable operational task where inputs arrive in a known format and the system produces a structured action. Examples include triaging inbound leads into CRM fields, drafting internal ticket summaries, or classifying invoice attachments for finance review.",
            "Every component of the workflow is documented and frozen prior to Day 1 so engineering stays focused on implementation and verification.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "Defined trigger",
                detail:
                  "A single entry event such as a webhook from your CRM, an inbound email parser, a form submission, or a cron schedule with idempotency keys to stop duplicate runs.",
              },
              {
                lead: "Bounded prompt and tool step",
                detail:
                  "A versioned prompt template with strict JSON schema output validation and one or two read/write API calls scoped to least-privilege credentials.",
              },
              {
                lead: "Human approval fallback",
                detail:
                  "Confidence thresholds, schema validation failures, or timeout errors route the record to a Slack, email, or dashboard review queue instead of writing unverified data.",
              },
              {
                lead: "Structured logging",
                detail:
                  "Every execution records timestamp, correlation ID, sanitized payload metadata, model version, token usage, and final status for operational debugging.",
              },
              {
                lead: "Verification and Compliance Assessments",
                detail:
                  "Before launch, the build goes through manual QA across edge-case payloads, a focused security review of credentials and webhook signatures, and Compliance Assessments documenting data flow and retention posture.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "rag-multi-agent-build",
      number: "03",
      title: "What requires a 3 to 6 week Audit-Ready Build",
      lead: "Retrieval over private knowledge bases and multi-agent orchestration introduce tenant isolation, permission enforcement, and evidence requirements that need a full pod",
      marginNote: {
        label: "Auditor boundary",
        text: "DecBricks delivers architecture, verification tests, and audit-ready documentation. Formal certification always stays with the client and their external auditor.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Once an AI system searches across internal documents, serves multiple customer organizations, or coordinates specialized agents that call multiple tools, the main engineering work shifts from prompt drafting to access control, retrieval accuracy, and reproducible security evidence.",
            "A 3 to 6 week Audit-Ready Build assigns a dedicated 2 to 5 person pod with an Executive PM and Project Lead. Work ships to a daily staging environment so your stakeholders can test retrieval quality and permission boundaries before final sign-off.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "Tenant-scoped vector retrieval",
                detail:
                  "Document chunking, metadata tagging, and query-time tenant filters enforced at the database layer so embeddings from one workspace can never be retrieved by another tenant.",
              },
              {
                lead: "Scoped RBAC and tool guards",
                detail:
                  "Role-based access checks verified before retrieval and before any agent tool call executes, preventing privilege escalation through indirect prompt injection.",
              },
              {
                lead: "Secret scanning and CycloneDX SBOM",
                detail:
                  "Automated repository secret scanning in CI, pinned dependency manifests, and a machine-readable CycloneDX Software Bill of Materials generated for the release build.",
              },
              {
                lead: "10-item Compliance Evidence Pack",
                detail:
                  "Structured artifacts mapped to SOC 2, ISO 27001, GDPR, HIPAA, or NIS2 readiness controls, covering architecture diagrams, data-flow records, security verification outputs, access matrices, and incident runbooks.",
              },
              {
                lead: "14-day defect fix and 100% handover",
                detail:
                  "Upon final payment, you receive 100% ownership of source code, ingestion scripts, Terraform or infrastructure definitions, evaluation datasets, and documentation, backed by a 14-day defect fix window against the signed specification.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "ai-scope-specification",
      number: "04",
      title: "Freeze your AI workflow or RAG scope in a written spec",
      lead: "Copy this YAML specification template to define triggers, tenant filters, RBAC rules, and verification deliverables before engineering starts",
      marginNote: {
        label: "Spec hygiene",
        text: "If you cannot fill in the retrieval tenant key and RBAC matrix yet, start with a single-workflow sprint or a short discovery brief before committing to a multi-agent build.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Ambiguous AI briefs stall during integration when teams discover that source documents lack clean ownership metadata or that a downstream API has strict rate limits. Writing down the exact trigger, retrieval filter, fallback behavior, and verification artifacts up front keeps both delivery tracks predictable.",
          ],
        },
        {
          type: "artifact",
          filename: "ai-workflow-rag-scope.yaml",
          language: "yaml",
          code: `project_name: "internal-ops-and-knowledge-ai"
delivery_track: "audit_ready_build_3_to_6_weeks" # or "launch_sprint_15_days"

workflow_layer:
  trigger:
    type: "webhook" # webhook | schedule | user_query
    signature_verification: "hmac_sha256"
    idempotency_key: "event_id"
  execution:
    structured_output_schema: "strict_json_v1"
    human_approval_fallback:
      enabled: true
      trigger_conditions:
        - "schema_validation_failed"
        - "confidence_below_threshold"
        - "external_write_action"
      review_channel: "ops-approval-queue"
  logging:
    pii_redaction: true
    fields: ["correlation_id", "tenant_id", "model_id", "latency_ms", "status"]

rag_and_agent_layer:
  enabled: true # set false for 15-day single-workflow sprint
  ingestion:
    sources: ["pdf_sops", "markdown_wiki", "ticket_exports"]
    chunk_metadata_required: ["tenant_id", "access_role", "source_uri", "updated_at"]
  retrieval:
    tenant_isolation: "enforced_at_query_filter"
    rbac_enforcement: "pre_retrieval_and_pre_tool_call"
    citation_requirement: "source_uri_and_chunk_id"
  agent_boundaries:
    max_tool_steps: 4
    read_only_default: true
    write_tools_require_human_approval: true

security_and_evidence:
  secret_scanning: "ci_blocking"
  sbom_format: "cyclonedx_json"
  deliverables:
    - "manual_qa_report"
    - "security_review_and_verification"
    - "compliance_evidence_pack_10_items" # Compliance Assessments for 15-day sprint
  post_launch:
    defect_fix_window_days: 14
    handover_ownership: "100_percent_source_infra_and_docs"`,
        },
      ],
    },
    {
      id: "ai-build-readiness-checklist",
      number: "05",
      title: "Pre-kickoff readiness checklist for AI builds",
      lead: "Verify these six operational inputs before choosing between a 15-day sprint and a 3 to 6 week Audit-Ready Build",
      blocks: [
        {
          type: "checklist",
          title: "AI Workflow and RAG Scoping Checklist",
          items: [
            {
              id: "ai-chk-1",
              task: "Lock the primary trigger and target output schema",
              criteria:
                "Sample JSON payloads for both incoming events and expected structured outputs are documented and signed off.",
            },
            {
              id: "ai-chk-2",
              task: "Define human approval fallback rules",
              criteria:
                "Every action that modifies CRM records, sends external messages, or fails validation has a named review queue and owner.",
            },
            {
              id: "ai-chk-3",
              task: "Confirm tenant and role metadata on source documents",
              criteria:
                "For RAG builds, every document source carries a reliable tenant identifier and role tag before indexing begins.",
            },
            {
              id: "ai-chk-4",
              task: "Separate staging credentials and test datasets",
              criteria:
                "API keys, sandbox CRM workspaces, and redacted sample documents are provisioned without exposing production secrets.",
            },
            {
              id: "ai-chk-5",
              task: "Agree on evaluation cases for retrieval and tool calls",
              criteria:
                "At least 20 representative prompts and expected answers or tool actions are prepared to verify staging builds.",
            },
            {
              id: "ai-chk-6",
              task: "Select your required security and evidence deliverables",
              criteria:
                "Stakeholders confirm whether baseline Compliance Assessments (15-day sprint) or the 10-item Compliance Evidence Pack and CycloneDX SBOM (3 to 6 week build) match upcoming customer or auditor reviews.",
            },
          ],
        },
        {
          type: "callout",
          title: "Confirm your track before committing engineering weeks",
          body: "Book a 15-min Scope Call to review your workflow trigger, document sources, and RBAC boundaries with an engineering lead. If your architecture involves sensitive data or internal schemas, you can request an NDA or a quick written strategy brief first.",
        },
      ],
    },
  ],
  faqs: [
    {
      question:
        "When should we start with a 15-day AI workflow sprint instead of a full RAG build?",
      answer:
        "Start with a 15-day frozen-scope Launch Sprint when your immediate goal is one bounded operational flow, such as enriching incoming CRM leads, routing support tickets, or drafting structured summaries with a human approval fallback. Move to a 3 to 6 week Audit-Ready Build when users need search across changing internal knowledge bases, multi-tenant data isolation, scoped RBAC, or coordinated multi-agent tool calls.",
    },
    {
      question:
        "How is tenant data kept separate in a RAG knowledge search system?",
      answer:
        "Each ingested document chunk is tagged with its tenant identifier and access role during indexing, and every vector query enforces those filters at the database layer before results reach the language model. Tool calls also check the active user role before executing so one workspace cannot query or mutate another tenant's records.",
    },
    {
      question:
        "Does the 10-item Compliance Evidence Pack replace an external SOC 2, ISO 27001, GDPR, or HIPAA audit?",
      answer:
        "No. The 10-item Compliance Evidence Pack, CycloneDX SBOM, secret scanning logs, and security verification reports are built and documented as evidence for your audit readiness and enterprise security reviews. Formal certification and regulatory attestation always remain with your organization and your external auditor.",
    },
    {
      question:
        "What do we own after handover, and how are post-launch bugs handled?",
      answer:
        "Upon final payment, you receive 100% handover of the source repositories, prompt and ingestion pipelines, infrastructure definitions, and documentation inside your own cloud and version-control accounts. Both tracks include a 14-day defect fix window covering any behavior that deviates from the signed specification.",
    },
  ],
  relatedSlugs: [
    "15-day-launch-sprint-vs-full-mvp-cost",
    "startup-security-evidence-pack-soc2-iso27001",
    "mvp-built-for-gdpr-hipaa-nis2-readiness",
  ],
};
