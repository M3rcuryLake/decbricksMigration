import type { GuideDocument } from "./types";

export const mvpGdprHipaaNis2Guide: GuideDocument = {
  slug: "mvp-built-for-gdpr-hipaa-nis2-readiness",
  code: "G-10",
  title: "HIPAA, GDPR, and NIS2 MVP readiness",
  summary:
    "Build a regulation-ready MVP from day one by enforcing five concrete engineering layers: pinned regional data residency, Postgres row-level tenant isolation, KMS encryption with automated rotation, verifiable 30-day erasure across databases and backups, and a tested 72-hour incident response runbook mapped to DPDP, GDPR, HIPAA, PCI DSS, SOC 2, ISO 27001/27017, NIST 800-53, NIST CSF, CIS, NIS2, and CRA.",
  topic: "Security architecture",
  updated: "2026-12-23",
  readingMinutes: 11,
  author: "Sagarika Mishra",
  authorRole: "Security & Architecture",
  schematic: {
    caption:
      "Five architectural layers that map a single MVP codebase to eleven security and privacy frameworks",
    nodes: [
      {
        chapterId: "data-residency-and-boundaries",
        index: "01",
        label: "Data residency",
        output: "Pinned compute, storage, and subprocessor regions",
      },
      {
        chapterId: "tenant-isolation-and-rls",
        index: "02",
        label: "Tenant isolation",
        output: "Forced Postgres RLS and composite tenant keys",
      },
      {
        chapterId: "kms-encryption-and-key-rotation",
        index: "03",
        label: "KMS and transport crypto",
        output: "CMK envelope encryption, annual rotation, TLS 1.3",
      },
      {
        chapterId: "thirty-day-erasure-proof",
        index: "04",
        label: "30-day erasure proof",
        output: "Cascading deletes, scrubbed logs, bounded backups",
      },
      {
        chapterId: "incident-response-and-framework-map",
        index: "05",
        label: "72-hour IR and mapping",
        output: "Tested runbook, tabletop log, 11-framework map",
      },
    ],
  },
  pdfDownload: {
    label: "Download 20-page redacted Evidence Pack (PDF)",
    href: "/downloads/Compliance_Evidence_Pack_REDACTED.pdf",
    note: "Public 20-page redacted sample documenting tested controls and architecture evidence.",
  },
  chapters: [
    {
      id: "data-residency-and-boundaries",
      number: "01",
      title: "Pin data residency and regional storage boundaries",
      lead: "Define where personal, health, and payment records live in infrastructure code before the first tenant signs up",
      marginNote: {
        label: "Boundary rule",
        text: "A database pinned to Frankfurt loses its residency boundary if error traces or file uploads still route through a US-only SaaS bucket.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Early prototypes usually default to a single US cloud region and global third-party SaaS endpoints for logs, analytics, and file uploads. When an EU healthcare buyer, an Indian fintech, or a European enterprise reviews that setup, cross-border data flows block procurement immediately.",
            "Enforce regional boundaries in infrastructure as code. Pin application compute, primary Postgres instances, read replicas, object storage buckets, queues, and KMS keys to the declared region (such as eu-central-1, ap-south-1, or us-east-1). Attach cloud organization policies that deny resource creation outside approved regions, and lock every subprocessor (transactional email, error tracking, observability) to its regional ingestion endpoint.",
          ],
          list: {
            items: [
              {
                lead: "Infrastructure region lock",
                detail:
                  "Declare one region variable per deployment cell in Terraform or Pulumi and enforce cloud SCP or IAM region conditions.",
              },
              {
                lead: "Storage and egress classification",
                detail:
                  "Tag every bucket and database with data class (PII, PHI, CHD, telemetry) and block public object access at the account level.",
              },
              {
                lead: "Subprocessor boundary register",
                detail:
                  "Record every external API, its hosting region, its data fields, and whether a DPA or BAA covers that endpoint.",
              },
            ],
          },
        },
        {
          type: "matrix",
          leftTitle: "Default Prototype Architecture",
          rightTitle: "Framework-Mapped MVP Architecture",
          rows: [
            {
              left: "Single default region; unmapped logs, analytics, and file uploads cross borders freely",
              right:
                "Region-pinned compute, DB, buckets, and KMS with cloud policy guards and a dated subprocessor map",
            },
            {
              left: "Application-layer WHERE tenant_id filters that one missed query can bypass",
              right:
                "Database-enforced Postgres RLS (FORCE ROW LEVEL SECURITY) plus composite (tenant_id, id) foreign keys",
            },
            {
              left: "Provider-managed default disk encryption and shared static secrets in .env files",
              right:
                "Customer-managed KMS keys with automated annual rotation, TLS 1.3 ingress, and short-lived workload credentials",
            },
            {
              left: "Soft-delete boolean flags; PII stays in backups and third-party logs indefinitely",
              right:
                "Verified cascading erasure, ingestion-time log scrubbing, and documented under-30-day rolling backup expiry",
            },
            {
              left: "Ad-hoc Slack troubleshooting during an outage with no notification clock or drill record",
              right:
                "Documented 24-hour and 72-hour incident response runbook, immutable audit logs, and dated tabletop drill evidence",
            },
          ],
        },
      ],
    },
    {
      id: "tenant-isolation-and-rls",
      number: "02",
      title: "Enforce row-level tenant isolation inside the database",
      lead: "Make cross-tenant data leakage impossible at the SQL layer even when an application route forgets a filter",
      marginNote: {
        label: "Fail closed",
        text: "Never run the application connection pool as a Postgres superuser or BYPASSRLS role, because either privilege disables every RLS policy.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Relying on developers to remember a WHERE tenant_id clause in every ORM query fails as soon as a reporting endpoint, background worker, or raw SQL migration ships without that predicate. Security reviewers ask directly how your database prevents Tenant A from reading Tenant B rows under a bug in application code.",
            "Solve this in Postgres with two complementary layers. First, add a non-null tenant_id column to every tenant-scoped table and enforce composite foreign keys (tenant_id, parent_id) so child records can never reference a parent owned by another tenant. Second, enable and force Row-Level Security on every tenant table, binding each transaction to SET LOCAL app.current_tenant_id from the verified auth context. When the session variable is unset, the policy evaluates to false and returns zero rows.",
            "Prove isolation continuously in CI. Run an automated integration test on every pull request that seeds two tenants, authenticates as Tenant A, and asserts zero rows returned and permission denied on direct UUID reads, updates, and inserts targeting Tenant B. Save the test output as dated evidence for SOC 2 (CC6.1, CC6.3), ISO 27001 (A.8.3), ISO 27017, HIPAA (164.312(a)(1)), PCI DSS (Req 7), NIST 800-53 (AC-3, AC-4), and CIS Control 6.",
          ],
        },
      ],
    },
    {
      id: "kms-encryption-and-key-rotation",
      number: "03",
      title: "Configure KMS key rotation and encryption at rest and in transit",
      lead: "Separate key custody from storage administration and verify cryptographic settings in infrastructure code",
      marginNote: {
        label: "Key separation",
        text: "Keep KMS key administration separate from application runtime IAM roles so a compromised app container cannot delete or export root keys.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Default cloud encryption checks a basic box, yet regulated buyers and assessors examine who controls the keys, how often keys rotate, and whether sensitive fields receive envelope encryption. Provision customer-managed keys (CMKs) in AWS KMS, GCP Cloud KMS, or Azure Key Vault inside the same region as your data store, and enable automated annual key rotation in Terraform.",
            "Encrypt every database volume, automated snapshot, object storage bucket, and message queue with those CMKs. For high-sensitivity fields (such as health identifiers, national IDs, or payment tokens), apply application-level envelope encryption with per-tenant data encryption keys (DEKs) wrapped by the KMS root key. Enforce TLS 1.3 with HSTS on all external endpoints and encrypted connections (TLS or mTLS) between application services, caches, and Postgres.",
            "Store zero static secrets in Git or container images. Use workload identity (OIDC or IAM roles for service accounts) for cloud access and rotate database credentials automatically through a secrets manager. These controls provide direct evidence for HIPAA (164.312(a)(2)(iv), 164.312(e)(1)), PCI DSS (Req 3, Req 4), SOC 2 (CC6.1, CC6.7), ISO 27001 (A.8.24), NIST 800-53 (SC-8, SC-12, SC-28), NIST CSF (PR.DS), CIS Control 3, and CRA data confidentiality obligations.",
          ],
        },
      ],
    },
    {
      id: "thirty-day-erasure-proof",
      number: "04",
      title: "Build verifiable 30-day erasure across databases, logs, and backups",
      lead: "Turn right-to-erasure requests into a repeatable, audited workflow instead of a manual database cleanup",
      marginNote: {
        label: "Backup reality",
        text: "Do not rewrite immutable point-in-time backups. Cap backup retention under 30 days and replay a deletion tombstone log if a restore ever runs.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Both GDPR Article 17 and India's DPDP Act require timely erasure of personal data once consent is withdrawn or retention purpose ends, and HIPAA requires documented media and record disposal. A soft-delete column (deleted_at) does not satisfy erasure when names, emails, or uploaded documents remain queryable in primary tables, search indexes, object storage, and log pipelines.",
            "Implement a deterministic erasure workflow that runs inside a single audited job. First, cascade-delete or irreversibly anonymize all primary and child rows for the user or tenant, delete associated objects in cloud storage, and evict cached entries and search index documents. Second, scrub personal payloads at log ingestion so raw emails, phone numbers, and health fields never land in observability tools. Third, configure automated rolling backup expiration to 14 or 28 days (strictly under 30 days) and retain an anonymized erasure ledger containing only the hashed subject identifier, request timestamp, completion timestamp, and affected table counts.",
            "This combination gives buyers and assessors testable evidence mapped to GDPR (Art. 17), DPDP (Sections 8 and 12), HIPAA (164.310(d)(2)(i)), ISO 27001 (A.8.10), and NIST 800-53 (MP-6, SI-12).",
          ],
        },
        {
          type: "artifact",
          filename: "tenant-isolation-and-erasure-spec.yaml",
          language: "yaml",
          code: `# Tenant Isolation (Postgres RLS) + 30-Day Erasure Verification Spec
version: 1
controls_mapped:
  - GDPR_Art_17_32
  - DPDP_Sec_8_12
  - HIPAA_164_312_a_1
  - SOC2_CC6_1_CC6_3
  - ISO27001_A8_3_A8_10
  - PCI_DSS_Req_7
  - NIST_800_53_AC3_MP6

postgres_rls_bootstrap: |
  -- 1. Non-superuser runtime role (cannot bypass RLS)
  CREATE ROLE app_runtime NOINHERIT LOGIN;

  -- 2. Composite tenant key prevents cross-tenant foreign key links
  CREATE TABLE tenant_records (
    tenant_id UUID NOT NULL,
    record_id UUID NOT NULL,
    subject_id UUID NOT NULL,
    payload_enc BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, record_id)
  );

  -- 3. Enable and force RLS; fail closed when session tenant is unset
  ALTER TABLE tenant_records ENABLE ROW LEVEL SECURITY;
  ALTER TABLE tenant_records FORCE ROW LEVEL SECURITY;

  CREATE POLICY tenant_isolation_policy ON tenant_records
    FOR ALL TO app_runtime
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid)
    WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

erasure_verification:
  sla_days: 30
  backup_retention_days: 28
  log_pii_scrubbing: true
  tombstone_replay_on_restore: true
  erasure_sql: |
    -- Executed inside tenant-scoped transaction and logged to erasure_audit
    DELETE FROM tenant_records
    WHERE tenant_id = current_setting('app.current_tenant_id', true)::uuid
      AND subject_id = :subject_id;
  ci_assertions:
    - name: cross_tenant_read_blocked
      actor_tenant: tenant_a
      target_tenant: tenant_b
      expect_rows: 0
    - name: unset_session_context_fails_closed
      actor_tenant: ""
      expect_rows: 0
    - name: erasure_removes_live_rows_and_writes_receipt
      expect_remaining_subject_rows: 0
      expect_audit_receipt_fields: [erasure_id, subject_hash, completed_at, backup_expiry_date]`,
        },
      ],
    },
    {
      id: "incident-response-and-framework-map",
      number: "05",
      title: "Ship a 72-hour incident response runbook and 11-framework control map",
      lead: "Test breach triage, regulator clocks, and vulnerability disclosure before launch so your team has dated drill evidence",
      marginNote: {
        label: "Certification boundary",
        text: "DecBricks builds to these frameworks and runs Compliance Assessments. Formal certification or attestation always stays with the client and their external auditor.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Regulatory timelines leave zero room for improvisation during an incident. GDPR Article 33 and NIS2 Article 23 set a 72-hour window for incident notification (with NIS2 and CRA also requiring a 24-hour early warning for significant incidents or actively exploited vulnerabilities). India's DPDP Act requires prompt breach intimation to the Data Protection Board and affected individuals, while HIPAA requires documented risk assessment and breach notification.",
            "Write a concise, version-controlled incident response runbook inside your repository before launch. Define severity tiers (SEV-1 through SEV-3), named incident commander and legal contacts, containment steps (token revocation, KMS key disablement, WAF block, tenant freeze), evidence preservation from immutable append-only audit logs, and pre-drafted notice templates. Run one 60-minute tabletop drill simulating a credential leak or cross-tenant bug, record the timestamps and remediation tickets, and file the dated drill summary in your evidence pack.",
            "By combining all five layers (residency, RLS isolation, KMS cryptography, 30-day erasure, and tested incident response), one clean MVP architecture maps directly to DPDP, GDPR, HIPAA, PCI DSS, SOC 2, ISO 27001/27017, NIST 800-53, NIST CSF, CIS, NIS2, and CRA. DecBricks builds to these frameworks and runs Compliance Assessments to verify controls and assemble dated evidence, while formal certification or audit sign-off stays with the client and their external auditor.",
          ],
          list: {
            items: [
              {
                lead: "Privacy frameworks (GDPR, DPDP)",
                detail:
                  "Regional storage boundaries, subprocessor register, ingestion log scrubbing, 30-day erasure receipts, and 72-hour breach workflow.",
              },
              {
                lead: "Regulated sector frameworks (HIPAA, PCI DSS)",
                detail:
                  "BAA-scoped regions, forced RLS access isolation, CMK encryption at rest and TLS 1.3 in transit, immutable access audit logs, and documented disposal.",
              },
              {
                lead: "Enterprise assurance (SOC 2, ISO 27001/27017)",
                detail:
                  "CI-tested tenant isolation, IAM least privilege, automated key rotation, change management trails, backup restore tests, and tabletop drill logs.",
              },
              {
                lead: "Engineering baselines (NIST 800-53, NIST CSF, CIS)",
                detail:
                  "Mapped AC, AU, CM, IR, MP, and SC control families, asset and dependency inventory, vulnerability scanning, and hardened cloud defaults.",
              },
              {
                lead: "EU cyber resilience (NIS2, CRA)",
                detail:
                  "24-hour early warning and 72-hour incident reporting runbook, CycloneDX SBOM generation, coordinated vulnerability disclosure policy, and secure-by-default cryptography.",
              },
            ],
          },
        },
        {
          type: "checklist",
          title: "5-Layer Readiness Checklist",
          items: [
            {
              id: "residency-pin",
              task: "Pin compute, Postgres, object storage, and KMS keys to approved regions in IaC",
              criteria:
                "Cloud region guard policy active; subprocessor register lists region and DPA/BAA status for every external API.",
            },
            {
              id: "rls-enforced",
              task: "Enable and force Postgres RLS with composite (tenant_id, id) keys on all tenant tables",
              criteria:
                "Runtime DB role lacks superuser and BYPASSRLS; CI cross-tenant test suite passes on every pull request.",
            },
            {
              id: "kms-rotation",
              task: "Encrypt databases, backups, and buckets with regional CMKs and enforce TLS 1.3",
              criteria:
                "Automated annual KMS key rotation enabled; zero static secrets in Git; workload identity used for cloud calls.",
            },
            {
              id: "erasure-30d",
              task: "Verify cascading user and tenant erasure with bounded backup retention under 30 days",
              criteria:
                "Automated erasure job removes live rows and storage objects, scrubs logs at ingestion, and writes an anonymized receipt.",
            },
            {
              id: "ir-72h-drill",
              task: "Publish a 24h/72h incident response runbook and complete one dated tabletop drill",
              criteria:
                "Immutable audit logs active; severity matrix, notification templates, and signed tabletop drill notes stored in the evidence pack.",
            },
          ],
        },
        {
          type: "callout",
          title: "Book a 15-min Scope Call or inspect our redacted Evidence Pack",
          body: "Need an MVP architecture mapped to HIPAA, GDPR, NIS2, DPDP, SOC 2, ISO 27001, or CRA before enterprise procurement starts? Book a 15-min Scope Call to review your target frameworks, or request an NDA and our redacted 20-page Evidence Pack sample showing how DecBricks builds and documents these controls.",
        },
      ],
    },
  ],
  faqs: [
    {
      question:
        "Does building to this checklist make our MVP SOC 2, ISO 27001, or HIPAA ready for audit?",
      answer:
        "Yes. Implementing regional residency, forced Postgres RLS, KMS key rotation, verified 30-day erasure, and a tested 72-hour incident response runbook establishes the technical controls and dated evidence artefacts external assessors inspect. DecBricks builds to these frameworks and runs Compliance Assessments, while formal certification or attestation always stays with the client and their external auditor.",
    },
    {
      question:
        "How can one MVP architecture map to eleven different frameworks without over-engineering?",
      answer:
        "DPDP, GDPR, HIPAA, PCI DSS, SOC 2, ISO 27001/27017, NIST 800-53, NIST CSF, CIS, NIS2, and CRA share the same core engineering foundations: tenant isolation, strong encryption, regional boundaries, verifiable deletion, SBOM tracking, and tested incident response. Building those five layers once and maintaining a single control mapping table covers overlapping clauses across all eleven frameworks.",
    },
    {
      question:
        "How do we prove 30-day erasure when encrypted point-in-time database backups exist?",
      answer:
        "Delete or anonymize live records and cloud storage objects immediately, scrub personal fields from logs at ingestion, and configure rolling backup expiration strictly under 30 days (such as 14 or 28 days). Keep an anonymized tombstone log of erased subject hashes so any emergency backup restore replays pending deletions before traffic resumes.",
    },
    {
      question:
        "Should we add Postgres RLS and KMS encryption during the MVP build or retrofit them later?",
      answer:
        "Build them into the MVP schema and infrastructure from day one. Retrofitting non-null tenant_id columns, composite foreign keys, forced RLS policies, and customer-managed KMS encryption onto a live multi-tenant database requires risky data migrations, downtime windows, and query rewrites right when enterprise deals are waiting on security review.",
    },
  ],
  relatedSlugs: [
    "startup-security-evidence-pack-soc2-iso27001",
    "dpdp-engineering-checklist",
    "production-readiness-architecture",
  ],
};
