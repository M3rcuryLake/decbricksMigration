import type { GuideDocument } from "./types";

export const vendorLockInChecklistGuide: GuideDocument = {
  slug: "vendor-lock-in-checklist-before-hiring-an-agency",
  code: "G-05",
  title: "Agency vendor lock-in checklist",
  summary:
    "Own your source code from commit one by placing the Git organization, domain registrar, cloud billing, and third-party accounts in your company name before work starts, then rotating every secret and revoking agency access at handover.",
  topic: "Contract & handover",
  updated: "2026-12-23",
  readingMinutes: 7,
  author: "DecBricks Engineering",
  authorRole: "Delivery & Architecture",
  schematic: {
    caption: "Six contract and handover controls that eliminate agency lock-in",
    nodes: [
      {
        chapterId: "own-accounts-before-commit-one",
        index: "01",
        label: "Day-one ownership",
        output: "Client-owned Git org, registrar, DNS, cloud, auth, and billing",
      },
      {
        chapterId: "rotate-credentials-and-revoke-access",
        index: "02",
        label: "Rotation and revocation",
        output: "Rotated secrets, removed IAM roles, and exported audit logs",
      },
      {
        chapterId: "defect-window-without-retainer",
        index: "03",
        label: "14-day defect SLA",
        output: "Written post-handover bug window tied to the signed spec",
      },
      {
        chapterId: "contract-clause-and-offboarding-runbook",
        index: "04",
        label: "Clause and runbook",
        output: "Plain-English IP transfer terms and offboarding checklist",
      },
    ],
  },
  chapters: [
    {
      id: "own-accounts-before-commit-one",
      number: "01",
      title: "Own repositories, domains, and cloud accounts from day one",
      lead: "Transferring infrastructure after launch creates vendor dependency and downtime risk for your product",
      marginNote: {
        label: "Root ownership rule",
        text: "Invite the agency as a scoped collaborator inside your accounts. Never accept collaborator access inside theirs.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Most agency lock-in happens during kickoff week, when a founder lets the vendor spin up repositories, domains, and hosting under agency-owned accounts to save an hour of setup. Months later, migrating production databases, DNS records, and payment webhooks becomes a high-risk project that requires vendor cooperation.",
            "Prevent that trap in the contract before the first line of code is written. Require three infrastructure boundaries to live under your company's legal entity and root billing from day one:",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "Source code repository ownership",
                detail:
                  "Create the GitHub or GitLab organization under your company email and billing. Grant agency engineers write access to specific repositories while keeping organization owner permissions internal. Every branch, commit history, pull request, infrastructure template, and CI workflow stays in your org from commit one.",
              },
              {
                lead: "Domain and DNS ownership",
                detail:
                  "Purchase the domain and host the DNS zone (Cloudflare, Route 53, or your registrar) inside an account registered to your company. Never allow an agency to register domains through a vendor reseller account or manage nameservers you cannot edit directly.",
              },
              {
                lead: "Cloud, auth, and payment accounts",
                detail:
                  "Provision AWS, GCP, Vercel, Auth0 or Clerk, Stripe, transactional email, and analytics under your company billing profile and root owner login. Assign least-privilege roles to agency engineers so you can audit changes and revoke access independently.",
              },
            ],
          },
        },
        {
          type: "matrix",
          leftTitle: "Clean handover contract",
          rightTitle: "Agency lock-in trap",
          rows: [
            {
              left: "Code committed daily to your GitHub or GitLab org with full history and CI pipelines",
              right: "Code developed in a private agency repo and delivered as a ZIP archive at the end",
            },
            {
              left: "Domain registrar and DNS zone held in your company account with your recovery email",
              right: "Domain purchased inside an agency reseller portal with manual transfer friction",
            },
            {
              left: "Cloud hosting, auth, Stripe, and email accounts billed directly to your company",
              right: "Shared agency cloud tenant or sub-accounts bundled into a monthly agency invoice",
            },
            {
              left: "All custom code, IaC, and build scripts assigned to your company upon payment",
              right: "Agency retains proprietary boilerplate licenses that restrict future teams from editing",
            },
            {
              left: "Explicit 14-day defect window against the signed spec without a mandatory retainer",
              right: "Post-launch bug fixes gated behind an ongoing maintenance retainer",
            },
          ],
        },
      ],
    },
    {
      id: "rotate-credentials-and-revoke-access",
      number: "02",
      title: "Rotate every secret and verify zero residual access",
      lead: "Removing a user from a dashboard does not invalidate the API keys and tokens they copied during the build",
      marginNote: {
        label: "Audit trail",
        text: "Export the IAM and Git audit logs right after offboarding so you have dated evidence that vendor access ended.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "During active development, external engineers legitimately handle database connection strings, webhook signing secrets, third-party API keys, and deployment tokens. Even with a trustworthy partner, shared secrets remain an operational and security exposure once the engagement concludes.",
            "Treat final handover as a controlled offboarding event with two mandatory steps performed on a live call or documented checklist:",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "Credential rotation at handover",
                detail:
                  "Rotate every production and staging secret on the day of final transfer: database passwords, cloud API keys, third-party service tokens (Stripe, auth provider, email, storage), webhook signing secrets, deploy tokens, and server SSH keys. Redeploy and run a smoke test after rotation to confirm nothing breaks.",
              },
              {
                lead: "Zero post-handover backdoor access",
                detail:
                  "Remove all agency human users, IAM roles, service accounts, personal access tokens, OAuth app grants, and repository deploy keys across Git, cloud, DNS, and SaaS tools. Review the account audit log to verify that every external identity is removed and that MFA is active on your root accounts.",
              },
            ],
          },
        },
      ],
    },
    {
      id: "defect-window-without-retainer",
      number: "03",
      title: "Lock in a 14-day post-handover defect window",
      lead: "Separate warranty fixes for signed scope from optional retainers for new features",
      marginNote: {
        label: "Scope clarity",
        text: "Attach the signed functional specification to the contract so both sides share an objective definition of a defect.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Some agencies refuse to fix bugs discovered after launch unless you sign an ongoing maintenance retainer. Others vanish the day the final invoice clears. A written 14-day post-handover defect window solves both problems cleanly.",
            "Define a defect in plain language: any reproducible behavior in the delivered software that fails to match the signed specification or documented acceptance criteria. The agency fixes reported defects within an agreed response time during those 14 calendar days without requiring a retainer. New features, third-party API changes, or changes made by your own team stay outside the defect window.",
            "Use the six-point verification checklist below before signing the statement of work and again before signing off on final handover.",
          ],
        },
        {
          type: "checklist",
          title: "6-point agency handover verification checklist",
          items: [
            {
              id: "lockin-1",
              task: "Source code repository ownership",
              criteria:
                "All repositories, full Git commit history, branches, infrastructure code, and CI/CD workflows live inside your company GitHub or GitLab organization from commit one.",
            },
            {
              id: "lockin-2",
              task: "Domain and DNS ownership",
              criteria:
                "Domain registrar login, WHOIS ownership, and DNS zone records sit inside your company account, outside any agency reseller portal.",
            },
            {
              id: "lockin-3",
              task: "Cloud, auth, and payment accounts",
              criteria:
                "AWS/GCP/Vercel, Auth0/Clerk, Stripe, email, and analytics accounts are registered to your company with your root owner and billing method.",
            },
            {
              id: "lockin-4",
              task: "Credential rotation at handover",
              criteria:
                "Production and staging API keys, database passwords, deploy tokens, webhook secrets, and SSH keys are rotated and smoke-tested on final transfer.",
            },
            {
              id: "lockin-5",
              task: "Zero post-handover backdoor access",
              criteria:
                "All agency IAM users, roles, service accounts, OAuth grants, and deploy keys are removed and confirmed in the platform audit logs.",
            },
            {
              id: "lockin-6",
              task: "14-day post-handover defect window",
              criteria:
                "Contract includes a written 14-day defect-fix SLA against the signed specification without requiring an ongoing retainer.",
            },
          ],
        },
      ],
    },
    {
      id: "contract-clause-and-offboarding-runbook",
      number: "04",
      title: "Copyable handover clause and offboarding runbook",
      lead: "Paste these plain-English terms into your statement of work and run the offboarding sequence at launch",
      marginNote: {
        label: "Legal review",
        text: "Have your counsel adapt the IP assignment language to your local jurisdiction before signing.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Clear contract language prevents awkward conversations at the end of a sprint. Share the clause below before kickoff so the vendor knows your operational expectations up front, then execute the YAML offboarding runbook on handover day.",
          ],
        },
        {
          type: "artifact",
          filename: "handover-ip-clause-and-offboarding.md",
          language: "markdown",
          code: `## Handover & IP Transfer Clause (Plain-English Draft)

1. Client-Owned Accounts from Day One
   All source code repositories, CI/CD workflows, domain registrations, DNS zones,
   cloud infrastructure (AWS/GCP/Vercel), authentication providers (Auth0/Clerk),
   payment accounts (Stripe), email services, and analytics accounts shall be
   created under Client-owned accounts and billing profiles prior to development.
   Vendor receives scoped collaborator access only.

2. Full Commit History & IP Assignment
   Vendor shall commit work regularly to the Client repository with full commit
   history, environment variable templates (.env.example), and deployment scripts.
   Upon receipt of agreed milestone payments, all intellectual property rights in
   custom deliverables assign solely to Client, with zero proprietary Vendor
   runtime dependencies that restrict Client or a successor team from modifying,
   building, or deploying the software.

3. Credential Rotation & Access Revocation
   On the Handover Date, Client and Vendor shall jointly rotate all production
   and staging credentials (API keys, database passwords, deploy tokens, webhook
   secrets, and SSH keys) and revoke all Vendor IAM users, service accounts,
   OAuth grants, and deploy keys. Vendor confirms zero retained copies of Client
   production secrets or customer data.

4. 14-Day Post-Handover Defect Window
   For 14 calendar days following the Handover Date, Vendor shall remediate any
   reproducible defect that deviates from the signed specification at no extra
   retainer obligation. Requests outside the signed specification are scoped
   separately.

---

## Offboarding Runbook (handover-offboarding.yaml)

\`\`\`yaml
handover_offboarding:
  date: "YYYY-MM-DD"
  owner: "client-engineering-lead"
  steps:
    - id: verify_git_ownership
      check: "Confirm Client org owner role, default branch protection, and CI runs green."
      evidence: "Screenshot of org members and passing main branch pipeline"

    - id: verify_domain_and_dns
      check: "Confirm domain registrar, DNS zone, and SSL renewal live in Client account."
      evidence: "Registrar ownership record and DNS zone export"

    - id: verify_cloud_and_saas_billing
      check: "Confirm root owner and billing on cloud, auth, Stripe, email, and analytics."
      evidence: "Account owner inventory sheet"

    - id: rotate_all_secrets
      targets:
        - database_passwords
        - cloud_and_third_party_api_keys
        - ci_deploy_tokens
        - webhook_signing_secrets
        - server_ssh_keys
      post_check: "Redeploy production and run documented smoke tests."

    - id: revoke_vendor_access
      targets:
        - git_org_collaborators_and_deploy_keys
        - cloud_iam_users_roles_and_service_accounts
        - dns_and_registrar_delegates
        - auth_payment_and_analytics_members
      evidence: "Exported IAM and Git audit logs showing revocation timestamps"

    - id: start_defect_window
      duration_days: 14
      scope_reference: "signed-functional-spec.md"
      channel: "Shared issue tracker or dedicated email thread"
\`\`\``,
        },
        {
          type: "callout",
          title: "DecBricks zero-lock-in handover standard",
          body: "Every DecBricks engagement, across both fixed-scope sprints and Audit-Ready Builds, follows this six-point handover standard by default. Your company owns the Git org, domain, cloud accounts, and third-party services from commit one, credentials rotate at handover, vendor access is revoked with audit evidence, and a 14-day defect window is written into the scope. Book a 15-min Scope Call to review your project boundaries, or request an NDA first before sharing any technical details.",
        },
      ],
    },
  ],
  faqs: [
    {
      question: "When should IP and source code ownership transfer to my company?",
      answer:
        "Put the repository inside your company GitHub or GitLab organization before the first commit, and tie legal IP assignment to each paid milestone in the contract. That way you hold continuous technical custody of the code and clean legal title as milestones complete.",
    },
    {
      question: "What if an agency says using their own GitHub or AWS account is faster?",
      answer:
        "Creating a GitHub organization, domain registrar account, and cloud billing profile takes less than an hour. Any time saved on day one is erased by the migration risk, downtime, and negotiation friction of moving live databases, DNS zones, and Stripe webhooks later.",
    },
    {
      question: "How do we confirm the agency has zero remaining access after handover?",
      answer:
        "Audit both identities and machine credentials. Remove vendor users from Git, cloud IAM, DNS, auth, Stripe, and analytics, delete any deploy keys, service accounts, or OAuth tokens created during the build, rotate every shared secret, and export the platform audit logs as your record.",
    },
    {
      question: "Does a clean handover help with future SOC 2 or ISO 27001 readiness?",
      answer:
        "Yes. Documented least-privilege access, full Git commit history, credential rotation logs, and timestamped vendor offboarding records provide concrete evidence for access control and change management readiness. Final certification always stays with your company and your external auditor.",
    },
  ],
  relatedSlugs: [
    "15-day-launch-sprint-vs-full-mvp-cost",
    "startup-security-evidence-pack-soc2-iso27001",
    "dpdp-engineering-checklist",
  ],
};
