import type { APIRoute } from "astro";
import faqs from "../data/faqs.json";
import { GUIDES } from "../data/guides";
import { SITE } from "../lib/sitemap";

const POLICY_FAQS = [
  {
    question: "What is the difference between a Launch Sprint and an Audit-Ready Build?",
    answer:
      "A Launch Sprint ($1,200-$2,000) is a strictly fixed-scope 15-day build (conditional on frozen scope before Day 1 and a 24-hour client feedback SLA) with 2 revision rounds and a 14-day defect window. An Audit-Ready Build ($5,000+, typically 3-6 weeks) is custom-quoted with 3 revision rounds, a 14-day defect window, Pre-Delivery Security Verification, and the 10-Item Compliance Evidence Pack.",
  },
  {
    question: "How do revisions, scope changes, and the 14-day defect window work?",
    answer:
      "Revisions adjust visual styling, copy, layout, or minor UX flows inside the signed specification, with a 5-business-day client review SLA. Any new page, role, endpoint, or integration outside the signed spec requires a signed Change Order. After handover, the 14-day defect window covers bugs against the signed spec only.",
  },
  {
    question: "Can DecBricks sign an NDA or share a strategy brief before a call?",
    answer:
      "Yes. Request a mutual NDA first (or send yours for review) before sharing private details, and ask for a quick written strategy brief outlining pod shape, likely exclusions, and sprint vs. build fit via hello@decbricks.com or when booking at https://cal.com/decbricks-team/meeting.",
  },
  {
    question: "Does DecBricks make our product SOC 2 or HIPAA certified?",
    answer:
      "No. DecBricks builds security and privacy controls mapped to frameworks such as SOC 2, ISO 27001, DPDP, GDPR, HIPAA, and NIS2 and delivers the 10-Item Compliance Evidence Pack, but formal certification always stays with the client and their accredited external auditor.",
  },
  {
    question: "Who owns the code, domains, and cloud accounts after handover?",
    answer:
      "The client owns 100% of source code repositories, domains, credentials, and third-party accounts upon final payment, while retaining 100% ownership of all client-provided materials at all times. DecBricks revokes internal and contributor access from client production environments at handover.",
  },
];

export const GET: APIRoute = () => {
  const sections: string[] = [];

  sections.push(
    `## Core Operating & Pricing FAQs\n\n${POLICY_FAQS.map((q) => `Q: ${q.question}\nA: ${q.answer}`).join("\n\n")}`,
  );

  for (const group of faqs) {
    const items = group.items
      .map((item) => `Q: ${item.question}\nA: ${item.answer}`)
      .join("\n\n");
    sections.push(`## ${group.category}\n\n${items}`);
  }

  for (const guide of GUIDES) {
    if (!guide.faqs?.length) continue;
    const items = guide.faqs
      .map((item) => `Q: ${item.question}\nA: ${item.answer}`)
      .join("\n\n");
    sections.push(`## Guide FAQ: ${guide.title} (${SITE}/guides/${guide.slug})\n\n${items}`);
  }

  const body = `# DecBricks — Frequently Asked Questions (Machine-Readable)

Source: ${SITE} | Contact: hello@decbricks.com | Booking: https://cal.com/decbricks-team/meeting

${sections.join("\n\n---\n\n")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
