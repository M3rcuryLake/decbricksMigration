import type { GuideDocument } from "./types";

export const startupSecurityEvidencePackGuide: GuideDocument = {
  slug: "startup-security-evidence-pack-soc2-iso27001",
  code: "G-03",
  title: "Startup security evidence pack",
  summary:
    "Enterprise security teams approve pre-certification startups when you submit a dated 14-artefact evidence pack covering data flows, tenant isolation tests, access controls, encryption, security scans, CycloneDX SBOM, incident response, backup restores, and policies mapped to SOC 2, ISO 27001, and DORA controls.",
  topic: "Security evidence",
  updated: "2026-12-23",
  readingMinutes: 10,
  author: "Sagarika Mishra",
  authorRole: "Security & Architecture",
  schematic: {
    caption:
      "Fourteen artefacts organized across architecture, operations, and governance for enterprise vendor reviews",
    nodes: [
      {
        chapterId: "vendor-review-reality",
        index: "01",
        label: "Reviewer expectations",
        output: "Dated proof mapped to questionnaire rows",
      },
      {
        chapterId: "core-architecture-artefacts",
        index: "02",
        label: "Data, access, crypto (E-01 to E-06)",
        output: "Flows, isolation tests, RBAC, KMS, audit logs, erasure",
      },
      {
        chapterId: "supply-chain-and-resilience",
        index: "03",
        label: "Supply chain and recovery (E-07 to E-11)",
        output: "Subprocessors, SBOM, STRIDE, IR tabletop, restore proof",
      },
      {
        chapterId: "governance-and-honest-gaps",
        index: "04",
        label: "Gaps, DORA, policies (E-12 to E-14)",
        output: "Known limits, DORA matrix, written policy pack",
      },
      {
        chapterId: "assembling-with-engineering",
        index: "05",
        label: "Build-time assembly",
        output: "Release-bound evidence ready for procurement and auditors",
      },
    ],
  },
  pdfDownload: {
    label: "Download 20-page redacted Evidence Pack (PDF)",
    href: "/downloads/Compliance_Evidence_Pack_REDACTED.pdf",
    note: "Public 20-page redacted sample documenting 33 tested controls across artefacts E-01 through E-14.",
  },
  chapters: [
    {
      id: "vendor-review-reality",
      number: "01",
      title: "What enterprise security reviewers actually check",
      lead: "Procurement stalls when startups answer 200-row questionnaires with prose assurances instead of dated engineering records.",
      marginNote: {
        label: "Audit boundary",
        text: "An evidence pack supplies primary technical proof for vendor reviews and audit readiness. Formal SOC 2 or ISO 27001 certification always stays with your company and your external auditor.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "When an enterprise buyer asks for a SOC 2 Type II report or an ISO 27001 certificate and you have neither yet, their security team falls back to a vendor risk questionnaire (SIG Lite, CAIQ, or a custom spreadsheet). They are checking whether your engineering controls exist in running code or only in a slide deck.",
            "Answering 'Yes' in column C without attaching test output triggers follow-up rounds that stretch procurement by weeks. Handing over a structured evidence pack up front lets the reviewer inspect real configurations, test runs, and control mappings in one pass.",
            "Our public 20-page redacted Evidence Pack sample (/downloads/Compliance_Evidence_Pack_REDACTED.pdf) shows this structure in full, covering 33 tested controls across artefacts E-01 through E-14. Every artefact ties back to a specific control objective so reviewers can trace each claim to a dated log, export, or test result.",
          ],
        },
        {
          type: "matrix",
          leftTitle: "What stalls a vendor review",
          rightTitle: "What clears it on first pass",
          rows: [
            {
              left: "Blanket 'Yes, we follow best practices' answers with no supporting files",
              right: "Dated test logs, SQL policies, and CI scan exports indexed by artefact ID",
            },
            {
              left: "Generic cloud architecture slide showing boxes without data residency regions",
              right: "E-01 data flow diagram listing exact storage regions, protocols, and egress sinks",
            },
            {
              left: "Verbal claim that tenants cannot read each other's records",
              right: "E-02 automated cross-tenant test suite showing blocked read and write attempts",
            },
            {
              left: "Claiming zero known issues or omitting unbuilt enterprise features",
              right: "E-12 known-limitations register with compensating controls and target dates",
            },
            {
              left: "Untested backup schedule noted in a wiki page",
              right: "E-11 timed restore drill proving measured RPO, RTO, and data integrity checksums",
            },
          ],
        },
      ],
    },
    {
      id: "core-architecture-artefacts",
      number: "02",
      title: "Data boundaries, access, and cryptography (E-01 to E-06)",
      lead: "The first six artefacts establish where customer data travels, how tenants stay separated, and how access and deletion are enforced.",
      marginNote: {
        label: "Verify in code",
        text: "Capture outputs directly from staging or production config exports rather than rewriting settings by hand into a Word document.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Enterprise reviewers start with data boundaries. They want to confirm which region holds their records, whether another customer can query their rows, who on your team holds production access, and whether deletion actually removes personal data.",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "E-01 Data flow and residency map",
                detail:
                  "A diagram and table tracing every ingress point, application service, database, queue, log sink, and third-party API. State the exact cloud regions where data is stored and processed, plus whether data crosses regional borders during backups or analytics.",
              },
              {
                lead: "E-02 Tenant isolation tests",
                detail:
                  "Automated integration test outputs proving that authenticated requests from Tenant A receive 403 or 404 responses when attempting direct ID lookups, list queries, file downloads, or mutations against Tenant B resources. Include database row-level security policies or query-layer scoping checks.",
              },
              {
                lead: "E-03 Access model and role matrix",
                detail:
                  "A documented RBAC table mapping every application role and internal engineering role to permitted actions. Include production access rules: MFA enforcement, least-privilege IAM policies, SSH or bastion restrictions, and offboarding revocation steps.",
              },
              {
                lead: "E-04 Encryption and key management",
                detail:
                  "Configuration proof showing TLS 1.2 or higher in transit (cipher suites and HSTS headers) and AES-256 encryption at rest for databases, object storage, and backups. Document KMS ownership, key rotation cadence, and secret storage outside source control.",
              },
              {
                lead: "E-05 Audit trail",
                detail:
                  "Sample structured log records and schema definitions showing how authentication events, permission changes, exports, and admin actions are recorded. Specify actor ID, timestamp, target resource, source IP, retention window, and tamper-evident storage settings.",
              },
              {
                lead: "E-06 Retention and erasure proof",
                detail:
                  "Scheduled retention job definitions and a test trace showing end-to-end account or record erasure across primary tables, search indexes, object buckets, and downstream webhooks, along with the documented backup expiration window.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "supply-chain-and-resilience",
      number: "03",
      title: "Supply chain, threat modeling, and recovery proofs (E-07 to E-11)",
      lead: "The next five artefacts demonstrate how you track third-party dependencies, scan code, model attacks, and recover from outages.",
      marginNote: {
        label: "SBOM format",
        text: "CycloneDX JSON is widely accepted by enterprise security portals and can be generated automatically on every release tag.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Once data boundaries are clear, reviewers inspect operational discipline. They check which subprocessors touch their data, whether known CVEs ship into production, how your team responds to a breach, and whether your backups actually restore.",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "E-07 Subprocessor register",
                detail:
                  "A live inventory of every vendor that processes or stores customer data (cloud hosting, transactional email, error tracking, payment processor, AI APIs). Include entity name, processing purpose, hosting region, DPA status, and notification process for adding new subprocessors.",
              },
              {
                lead: "E-08 Scan reports and CycloneDX SBOM",
                detail:
                  "Dated outputs from SAST, dependency vulnerability scanning (SCA), secret scanning, and container or IaC checks tied to the current release commit, paired with a machine-readable CycloneDX SBOM listing direct and transitive packages.",
              },
              {
                lead: "E-09 STRIDE threat model",
                detail:
                  "An architecture review evaluating Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege across trust boundaries. Map each identified threat to a concrete engineering mitigation or tracked ticket.",
              },
              {
                lead: "E-10 IR runbook and tabletop report",
                detail:
                  "A step-by-step Incident Response runbook defining severity levels, escalation owners, containment actions, and customer notification timelines, accompanied by a dated tabletop exercise report documenting a simulated incident and follow-up actions.",
              },
              {
                lead: "E-11 Backup and restore test",
                detail:
                  "Execution logs from a real restore drill into an isolated environment. Record backup frequency, target RPO and RTO, measured restore duration, row-count or checksum verification, and the engineer who signed off on the run.",
              },
            ],
          },
        },
        {
          type: "artifact",
          filename: "evidence-pack-manifest.json",
          language: "json",
          code: `{
  "pack_version": "2026.12",
  "release_commit": "a4f92c1",
  "tested_controls_count": 33,
  "frameworks_mapped": ["SOC2-TSC", "ISO27001-2022", "DORA-ICT"],
  "certification_notice": "Evidence for readiness and vendor review only. Formal certification stays with the client and an accredited external auditor.",
  "artefacts": [
    { "id": "E-01", "name": "Data Flow and Residency Map", "path": "01-data-flow-residency.pdf", "cadence": "per-architecture-change" },
    { "id": "E-02", "name": "Tenant Isolation Test Suite", "path": "02-tenant-isolation-tests.json", "cadence": "every-ci-release" },
    { "id": "E-03", "name": "Access Model and Role Matrix", "path": "03-access-role-matrix.csv", "cadence": "quarterly" },
    { "id": "E-04", "name": "Encryption and Key Management", "path": "04-encryption-kms-config.md", "cadence": "per-release" },
    { "id": "E-05", "name": "Audit Trail Schema and Samples", "path": "05-audit-trail-samples.json", "cadence": "per-release" },
    { "id": "E-06", "name": "Retention and Erasure Proof", "path": "06-retention-erasure-trace.log", "cadence": "quarterly" },
    { "id": "E-07", "name": "Subprocessor Register", "path": "07-subprocessor-register.csv", "cadence": "continuous" },
    { "id": "E-08", "name": "Security Scans and CycloneDX SBOM", "path": "08-scans-sbom-cyclonedx.json", "cadence": "every-ci-release" },
    { "id": "E-09", "name": "STRIDE Threat Model", "path": "09-stride-threat-model.md", "cadence": "semi-annual" },
    { "id": "E-10", "name": "IR Runbook and Tabletop Report", "path": "10-ir-runbook-tabletop.pdf", "cadence": "semi-annual" },
    { "id": "E-11", "name": "Backup and Restore Drill Log", "path": "11-backup-restore-drill.log", "cadence": "quarterly" },
    { "id": "E-12", "name": "Known-Limitations Register", "path": "12-known-limitations.md", "cadence": "per-release" },
    { "id": "E-13", "name": "DORA Readiness Matrix", "path": "13-dora-readiness-matrix.csv", "cadence": "quarterly" },
    { "id": "E-14", "name": "Security Policy Pack", "path": "14-policy-pack.pdf", "cadence": "annual" }
  ]
}`,
        },
      ],
    },
    {
      id: "governance-and-honest-gaps",
      number: "04",
      title: "Known limitations, DORA mapping, and policies (E-12 to E-14)",
      lead: "The final three artefacts document open gaps candidly, map EU operational resilience controls, and package written policies.",
      marginNote: {
        label: "Why E-12 builds trust",
        text: "Senior security reviewers expect early-stage products to have gaps. Disclosing them with compensating controls moves deals forward faster than hiding them.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Technical controls alone leave governance questions unanswered. Regulated buyers, especially European financial entities and global enterprises, expect honest gap tracking, operational resilience mappings, and baseline written policies.",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "E-12 Known-limitations register",
                detail:
                  "A plain ledger of controls that are partial or planned (for example, BYOK encryption, SCIM provisioning, or automated SIEM forwarding). For each item, list current risk level, active compensating control, owner, and target quarter.",
              },
              {
                lead: "E-13 DORA readiness matrix",
                detail:
                  "A control-mapping table aligning your existing architecture, incident reporting, third-party register, and recovery testing to EU Digital Operational Resilience Act (DORA) ICT risk requirements so European buyers can evaluate third-party ICT exposure quickly.",
              },
              {
                lead: "E-14 Policy pack",
                detail:
                  "Concise, version-controlled policies covering Information Security, Access Control, Change Management, Vulnerability Management, Acceptable Use, and Data Retention. Keep every policy aligned with what engineering actually executes so an auditor sees zero drift.",
              },
            ],
          },
        },
        {
          type: "checklist",
          title: "Pre-submission vendor review checklist",
          items: [
            {
              id: "ep-chk-1",
              task: "Match every artefact timestamp to the current production release",
              criteria:
                "E-02 tests, E-08 scans, and CycloneDX SBOM reference the active release commit hash and are less than 30 days old.",
            },
            {
              id: "ep-chk-2",
              task: "Verify redacted sample hygiene before external sharing",
              criteria:
                "All internal secrets, customer identifiers, private hostnames, and personal emails are scrubbed from log samples and screenshots.",
            },
            {
              id: "ep-chk-3",
              task: "Cross-check subprocessor list against live environment variables",
              criteria:
                "Every external API key or webhook domain active in production appears in E-07 with its hosting region and processing purpose.",
            },
            {
              id: "ep-chk-4",
              task: "Confirm E-11 restore drill includes verification metrics",
              criteria:
                "The restore log states exact start time, completion time, measured RTO, and a data-integrity check against the restored database.",
            },
            {
              id: "ep-chk-5",
              task: "Align E-12 known limitations with sales commitments",
              criteria:
                "Every gap disclosed in E-12 has an assigned owner and matches the roadmap shared with the buyer during technical discovery.",
            },
            {
              id: "ep-chk-6",
              task: "State audit and certification boundaries clearly",
              criteria:
                "Cover sheet states that controls are built and tested for readiness and that formal certification remains with your company and an external auditor.",
            },
          ],
        },
      ],
    },
    {
      id: "assembling-with-engineering",
      number: "05",
      title: "Shipping security evidence alongside the product",
      lead: "Generating artefacts inside the engineering workflow removes the multi-week scramble when a procurement team opens a review.",
      marginNote: {
        label: "Sample reference",
        text: "Review the 20-page redacted sample PDF (33 tested controls across E-01 to E-14) to see the exact level of detail enterprise reviewers expect.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Treating security documentation as a post-launch chore forces engineers to reconstruct architecture diagrams and hunt for old scan outputs while an enterprise deal sits paused in legal review. Wiring evidence generation into your build and release pipeline keeps E-01 through E-14 current as code changes.",
            "Before you send your first pack, compare your draft against our public 20-page redacted Evidence Pack sample (/downloads/Compliance_Evidence_Pack_REDACTED.pdf). It documents 33 tested controls across all 14 artefacts so your team can benchmark scope, redaction standards, and control mappings.",
          ],
        },
        {
          type: "callout",
          title: "DecBricks Audit-Ready Build",
          body: "DecBricks ships production software with security evidence built in from day one. A dedicated 2 to 5 person pod led by an Executive PM and Project Lead delivers in 3 to 6 weeks with daily staging deployments, Pre-Delivery Security Verification, Compliance Assessments, 3 revision rounds, a 14-day post-launch defect fix window, and 100% code and infrastructure handover on final payment. Every Audit-Ready Build includes our 10-item Evidence Pack, expandable to all 14 artefacts (E-01 through E-14) mapped to SOC 2, ISO 27001, and DORA readiness. Formal certification always stays with your company and your chosen external auditor.",
        },
      ],
    },
  ],
  faqs: [
    {
      question:
        "Can a startup pass an enterprise security review without a SOC 2 or ISO 27001 report?",
      answer:
        "Yes. Enterprise security teams routinely approve early-stage vendors through a security questionnaire plus primary technical evidence. Submitting a dated pack covering data flows, tenant isolation tests, encryption, RBAC, vulnerability scans, SBOM, incident response, and backup restore logs answers their risk checks directly while you prepare for a formal audit.",
    },
    {
      question: "What is inside the 20-page redacted Evidence Pack sample?",
      answer:
        "The public redacted PDF (/downloads/Compliance_Evidence_Pack_REDACTED.pdf) walks through 33 tested controls across all 14 artefacts (E-01 to E-14), showing redacted real-world layouts for architecture data flows, isolation test results, role matrices, KMS configs, audit log samples, CycloneDX SBOM summaries, STRIDE threat tables, restore drills, known limitations, DORA mappings, and baseline policies.",
    },
    {
      question:
        "Why include a Known-Limitations Register (E-12) when sending documentation to a buyer?",
      answer:
        "Enterprise reviewers know an early-stage product rarely has every enterprise control turned on. Listing open gaps transparently alongside active compensating controls and target delivery dates shows engineering discipline and prevents late-stage surprises during contract redlines.",
    },
    {
      question:
        "Does an Evidence Pack replace an external SOC 2 or ISO 27001 auditor?",
      answer:
        "No. An Evidence Pack documents how your system is built, tested, and mapped to control frameworks so you can clear vendor reviews and enter audit fieldwork prepared. Formal attestation or certification always stays with your organization and an accredited external auditor.",
    },
  ],
  relatedSlugs: [
    "15-day-launch-sprint-vs-full-mvp-cost",
    "vendor-lock-in-checklist-before-hiring-an-agency",
    "production-readiness-architecture",
  ],
};
