import type { GuideDocument } from "./types";

export const productionReadinessGuide: GuideDocument = {
  slug: "production-readiness-architecture",
  code: "G-01",
  title: "Production readiness for AI\u2011built products",
  summary:
    "Close the gap between a working prototype and a shippable multi-tenant system",
  topic: "Production engineering",
  updated: "2026-12-18",
  readingMinutes: 9,
  author: "Ankit Mukherjee",
  authorRole: "Engineering Lead",
  schematic: {
    caption: "Five load-bearing layers separating a local demo from production traffic",
    nodes: [
      {
        chapterId: "tenant-boundaries",
        index: "01",
        label: "Tenant and session isolation",
        output: "Server-enforced workspace scoping and token revocation",
      },
      {
        chapterId: "api-edge-contracts",
        index: "02",
        label: "API edge validation",
        output: "Schema parsing, rate limits, and clean error boundaries",
      },
      {
        chapterId: "audit-and-recovery",
        index: "03",
        label: "Audit trails and recovery",
        output: "Immutable admin logs with soft-delete restore paths",
      },
      {
        chapterId: "deploy-and-rollback",
        index: "04",
        label: "Reversible migrations",
        output: "Zero-downtime expand-contract deploys and secret vaults",
      },
      {
        chapterId: "handover-pack",
        index: "05",
        label: "Release verification pack",
        output: "SBOM, data-flow sheet, and incident contact order",
      },
    ],
  },
  chapters: [
    {
      id: "tenant-boundaries",
      number: "01",
      title: "Enforce tenant boundaries at the query layer",
      lead: "A single test user in local development never exposes missing workspace scoping",
      marginNote: {
        label: "Common prototype failure",
        text: "Client-filtered lists hide other tenants visually while the API still returns their rows on direct ID lookup.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "AI coding tools generate working CRUD routes quickly because they optimize for the happy path. The moment a second paying organization signs in, any query that trusts a client-supplied workspace ID becomes a cross-tenant data leak.",
            "Move every authorization check out of route handlers and into a verified session context that is passed into the data access layer. Never read workspace or role identifiers from request bodies.",
          ],
          list: {
            ordered: false,
            items: [
              {
                lead: "Derive workspace from the signed session",
                detail:
                  "Resolve user ID, organization ID, and role on the server before touching any repository function.",
              },
              {
                lead: "Scope every read and write by tenant ID",
                detail:
                  "Include the tenant predicate in composite primary or unique lookups, or enforce row-level security directly in Postgres.",
              },
              {
                lead: "Revoke sessions on role downgrade",
                detail:
                  "Short-lived access tokens paired with server-side session records prevent removed members from holding stale access.",
              },
            ],
          },
        },
        {
          type: "matrix",
          leftTitle: "Ship in production",
          rightTitle: "Leave in the prototype",
          rows: [
            {
              left: "Composite WHERE id = $1 AND org_id = $2 on every lookup",
              right: "Lookup by bare record ID followed by an optional UI hide",
            },
            {
              left: "Server-side session table with instant revocation",
              right: "Long-lived stateless JWT with no invalidation list",
            },
            {
              left: "Explicit role guard per mutation endpoint",
              right: "Hidden admin button in the navigation bar",
            },
          ],
        },
      ],
    },
    {
      id: "api-edge-contracts",
      number: "02",
      title: "Validate every payload at the API edge",
      lead: "Treat every incoming request as untrusted input before it reaches storage or third-party webhooks",
      marginNote: {
        label: "Error hygiene",
        text: "Return a stable error code and request ID to the caller while logging stack traces strictly server-side.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Prototype routes often pass request JSON directly into an ORM update call. That allows mass-assignment of internal columns like billing plan, verification flags, or owner IDs.",
            "Define strict input schemas at the route boundary, strip unknown keys by default, and attach rate limits to authentication, search, and export endpoints.",
          ],
        },
        {
          type: "artifact",
          filename: "src/server/edge-guard.ts",
          language: "typescript",
          code: `import { z } from "zod";

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    environment: z.enum(["staging", "production"]),
  })
  .strict();

export function parseEdgeInput<T>(schema: z.ZodType<T>, raw: unknown): T {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new Response(
      JSON.stringify({ error: "invalid_payload", issues: result.error.issues.length }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }
  return result.data;
}`,
        },
      ],
    },
    {
      id: "audit-and-recovery",
      number: "03",
      title: "Log destructive actions and build recovery paths",
      lead: "Enterprise buyers ask who changed permissions, exported records, or deleted a workspace",
      marginNote: {
        label: "Audit scope",
        text: "Record actor ID, target resource, action verb, timestamp, and request IP in an append-only table.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Hard deletes feel clean during prototyping until a customer accidentally removes a project on Friday afternoon. Pair soft-delete timestamps with a defined retention window before permanent purge.",
            "Write audit events in the same database transaction as the state change so an action can never succeed without leaving a trace.",
          ],
        },
        {
          type: "callout",
          title: "Keep the UI the prototype proved",
          body: "You rarely need to throw away validated screens. Preserve the interface customers understood and rebuild the load-bearing auth, validation, and audit layers underneath with written acceptance criteria.",
        },
      ],
    },
    {
      id: "deploy-and-rollback",
      number: "04",
      title: "Make migrations reversible and separate secrets",
      lead: "A broken release is recoverable in minutes only when the database schema tolerates the previous build",
      marginNote: {
        label: "Expand and contract",
        text: "Add new columns as nullable, ship dual-write code, backfill, and drop old columns in a separate follow-up release.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Destructive column renames or drops lock you out of instant application rollbacks. Split every schema change into an additive deploy followed by a cleanup deploy once the new build is verified in production.",
            "Provision repositories, cloud accounts, DNS zones, and secret vaults under the client's own billing entity from day one so handover requires zero infrastructure migration.",
          ],
        },
        {
          type: "checklist",
          title: "Pre-launch production readiness check",
          items: [
            {
              id: "pr-tenant-tests",
              task: "Cross-tenant integration tests pass",
              criteria: "Automated test proves User A receives 403 or 404 on User B resource IDs",
            },
            {
              id: "pr-edge-schemas",
              task: "Strict schema validation on all write routes",
              criteria: "Unknown payload keys are rejected or stripped before database writes",
            },
            {
              id: "pr-rate-limits",
              task: "Rate limits active on public and auth routes",
              criteria: "Brute-force and burst requests return 429 with Retry-After headers",
            },
            {
              id: "pr-audit-tx",
              task: "Transactional audit logging on admin actions",
              criteria: "Role changes, exports, and deletes write append-only audit rows",
            },
            {
              id: "pr-rollback",
              task: "Rollback tested on staging with live data shape",
              criteria: "Previous release boots cleanly against the latest schema migration",
            },
            {
              id: "pr-secrets",
              task: "Secrets isolated from source and build artifacts",
              criteria: "Zero server keys present in client bundles or repository history",
            },
          ],
        },
      ],
    },
    {
      id: "handover-pack",
      number: "05",
      title: "Assemble the buyer-ready evidence pack",
      lead: "Four concise documents turn a month of procurement back-and-forth into one review call",
      marginNote: {
        label: "No lock-in standard",
        text: "Handover is complete only when an internal engineer can clone one repository, read one runbook, and deploy independently.",
      },
      blocks: [
        {
          type: "prose",
          paragraphs: [
            "Security questionnaires repeat the same underlying questions: where data lives, who can access production, how dependencies are patched, and what happens during an incident.",
            "Generate the evidence pack during the final sprint while architecture decisions are fresh rather than reconstructing it six months later under deal pressure.",
          ],
          list: {
            ordered: true,
            items: [
              {
                lead: "One-page data flow sheet",
                detail: "Names every storage region, queue, and third-party subprocessor touching customer data.",
              },
              {
                lead: "Access control matrix",
                detail: "Lists every user role, admin capability, MFA requirement, and offboarding step.",
              },
              {
                lead: "Release SBOM and dependency scan",
                detail: "Ties automated vulnerability output directly to the deployed commit SHA.",
              },
              {
                lead: "Incident response runbook",
                detail: "Defines severity tiers, rollback commands, and customer notification order.",
              },
            ],
          },
        },
      ],
    },
  ],
  relatedSlugs: ["dpdp-engineering-checklist"],
};
