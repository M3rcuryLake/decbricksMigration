import type { GuideDocument } from "./types";

export const dpdpChecklistGuide: GuideDocument = {
  slug: "dpdp-engineering-checklist",
  code: "G-02",
  title: "India's DPDP engineering checklist for small SaaS",
  summary:
    "Four technical controls a small product team can ship ahead of the 13 May 2027 deadline",
  topic: "Privacy architecture",
  updated: "2026-12-18",
  readingMinutes: 7,
  author: "Sagarika Mishra",
  authorRole: "Security & Compliance",
  schematic: {
    caption: "Four engineering controls mapped to DPDP technical obligations",
    nodes: [
      {
        chapterId: "data-inventory",
        index: "01",
        label: "Personal data map",
        output: "Table, log, and webhook inventory with dead fields removed",
      },
      {
        chapterId: "itemized-consent",
        index: "02",
        label: "Consent and withdrawal",
        output: "Versioned consent ledger with self-serve revocation",
      },
      {
        chapterId: "retention-in-code",
        index: "03",
        label: "Automated retention",
        output: "Scheduled purge jobs for inactive accounts and logs",
      },
      {
        chapterId: "breach-runbook",
        index: "04",
        label: "Tested breach runbook",
        output: "Detection, isolation, and notice draft workflow",
      },
    ],
  },
  chapters: [
    {
      id: "data-inventory",
      number: "01",
      title: "Map every personal data sink and drop unused fields",
      lead: "You cannot enforce retention or deletion on fields scattered across unmapped logs and webhooks",
      marginNote: {
        label: "Minimization wins",
        text: "Every personal field you stop collecting removes an entire surface from future deletion and breach obligations.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Start with a single spreadsheet or markdown registry inside your main repository. List every database table, analytics event, error tracker, and third-party webhook that receives names, phone numbers, email addresses, or device identifiers.",
            "Scrub request bodies from application logs by default so personal payloads never leak into third-party log aggregators.",
          ],
        },
        {
          type: "matrix",
          leftTitle: "Keep in scope",
          rightTitle: "Strip at ingestion",
          rows: [
            {
              left: "Explicitly typed user profile columns with documented purpose",
              right: "Full raw HTTP request bodies dumped into stdout logs",
            },
            {
              left: "Opaque internal user UUID in analytics events",
              right: "Email address or phone number attached to page-view telemetry",
            },
            {
              left: "Signed subprocessor list tied to environment config",
              right: "Unowned marketing pixels added through ad-hoc scripts",
            },
          ],
        },
      ],
    },
    {
      id: "itemized-consent",
      number: "02",
      title: "Build itemized consent and one-click withdrawal",
      lead: "Withdrawing consent must be as direct in the interface as granting it was at signup",
      marginNote: {
        label: "Auditability",
        text: "Store the exact notice version string alongside the consent timestamp so you can prove what the user agreed to.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Present plain-language notice before collecting personal data, stating what is collected and why. Avoid bundling optional marketing processing with core account creation.",
            "Wire the withdrawal control directly to downstream workers so revoking consent halts processing automatically instead of opening a manual support ticket.",
          ],
        },
        {
          type: "artifact",
          filename: "sql/consent_ledger.sql",
          language: "sql",
          code: `create table consent_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  purpose text not null,
  notice_version text not null,
  status text not null check (status in ('granted', 'withdrawn')),
  recorded_at timestamptz not null default now()
);

create index idx_consent_user_purpose
  on consent_events (user_id, purpose, recorded_at desc);`,
        },
      ],
    },
    {
      id: "retention-in-code",
      number: "03",
      title: "Enforce retention and erasure in scheduled code",
      lead: "Manual deletion checklists fail silently as soon as the team gets busy",
      marginNote: {
        label: "Cascading erasure",
        text: "Verify that user erasure also clears object storage uploads, search indexes, and cached exports.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Attach explicit expiry windows to temporary exports, session logs, and inactive accounts. Run an idempotent nightly job that purges expired records and emits a summary metric without logging the deleted personal values.",
          ],
        },
        {
          type: "checklist",
          title: "DPDP technical readiness check",
          items: [
            {
              id: "dpdp-map",
              task: "Repository data map covers DB, logs, and webhooks",
              criteria: "Every personal field has a named purpose and storage location",
            },
            {
              id: "dpdp-log-scrub",
              task: "PII redaction enabled in structured logger",
              criteria: "Emails, tokens, and phone numbers are masked before log shipping",
            },
            {
              id: "dpdp-consent-ledger",
              task: "Consent events recorded with notice version",
              criteria: "Append-only ledger captures grant and withdrawal timestamps",
            },
            {
              id: "dpdp-self-withdraw",
              task: "Working withdrawal control in account settings",
              criteria: "Revoking consent stops non-essential processing automatically",
            },
            {
              id: "dpdp-purge-job",
              task: "Automated retention purge job verified on staging",
              criteria: "Expired exports and inactive records clear across DB and storage",
            },
          ],
        },
      ],
    },
    {
      id: "breach-runbook",
      number: "04",
      title: "Rehearse the breach response runbook before launch",
      lead: "Nobody writes a clear incident notice from scratch while production alerts are firing",
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Keep a short, version-controlled runbook naming who isolates compromised credentials, who captures forensic logs before rotating keys, and who drafts plain-language notice for affected users and regulators.",
          ],
        },
        {
          type: "callout",
          title: "Scope honesty",
          body: "Technical controls prepare your engineering surface for DPDP obligations. Legal counsel remains responsible for statutory interpretation and formal regulatory filings.",
        },
      ],
    },
  ],
  relatedSlugs: ["production-readiness-architecture"],
};
