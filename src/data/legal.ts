export type LegalInlineSegment =
  | string
  | { text: string; href: string };

export type LegalBlock =
  | { type: "p"; content: LegalInlineSegment[] }
  | { type: "ul"; items: LegalInlineSegment[][] };

export interface LegalSection {
  id: string;
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  slug: "terms" | "privacy";
  title: string;
  metaTitle: string;
  metaDescription: string;
  lastUpdated: string;
  intro: LegalInlineSegment[][];
  companionLabel: string;
  companionTitle: string;
  companionHref: string;
  sections: LegalSection[];
}

export const TERMS_DOCUMENT: LegalDocument = {
  slug: "terms",
  title: "Terms of Service",
  metaTitle: "Terms of Service — Decbricks",
  metaDescription:
    "Terms of Service governing access to and use of the Decbricks website, services, and digital solutions.",
  lastUpdated: "8th December, 2026",
  intro: [
    [
      "Welcome to Decbricks. These Terms of Service govern your access to and use of the Decbricks website, services and digital solutions. By accessing our website or engaging our services, you agree to the terms below. If you do not agree, please do not use the website or submit enquiries through it.",
    ],
    [
      "Decbricks LLP is a Limited Liability Partnership registered in India, and these Terms are governed by Indian law, wherever you are located. Section 17 adds a few points for clients and visitors outside India.",
    ],
  ],
  companionLabel: "Companion policy",
  companionTitle: "Privacy Policy",
  companionHref: "/privacy",
  sections: [
    {
      id: "about-decbricks",
      heading: "1. About Decbricks",
      blocks: [
        {
          type: "p",
          content: [
            '"Decbricks", "we", "us" and "our" mean Decbricks LLP, a Limited Liability Partnership registered in India and based in Chennai, India, which operates the website decbricks.com.',
          ],
        },
        {
          type: "p",
          content: [
            "We provide technology-driven services and digital solutions, including:",
          ],
        },
        {
          type: "ul",
          items: [
            ["Website design and development"],
            ["Web application development"],
            ["UI/UX design"],
            ["Digital strategy and consulting"],
            ["Branding and creative solutions"],
            ["Technology and business support services"],
            ["Other customised digital solutions agreed upon with clients"],
          ],
        },
        {
          type: "p",
          content: [
            "We work with individuals, startups, businesses and organisations, in India and abroad, to develop solutions suited to their requirements.",
          ],
        },
      ],
    },
    {
      id: "scope-of-services",
      heading: "2. Scope of Services",
      blocks: [
        {
          type: "p",
          content: [
            "The specific services, deliverables, timelines and pricing will be agreed in a written proposal or statement of work before a project begins. These Terms apply to the website and to every statement of work we both sign. If a signed statement of work conflicts with these Terms, the statement of work prevails for that engagement.",
          ],
        },
        {
          type: "p",
          content: [
            "Nothing on this website is a binding offer. Enquiries submitted through the contact form or the booking widget are requests to start a conversation, not orders.",
          ],
        },
        {
          type: "p",
          content: [
            "Any additional requirements or changes requested after a project has started may result in revised timelines, deliverables or costs, which we will quote before carrying them out.",
          ],
        },
        {
          type: "p",
          content: [
            "Decbricks reserves the right to modify its service offerings based on business requirements and operational capabilities.",
          ],
        },
      ],
    },
    {
      id: "client-responsibilities",
      heading: "3. Client Responsibilities",
      blocks: [
        { type: "p", content: ["Clients agree to:"] },
        {
          type: "ul",
          items: [
            ["Provide accurate project information and requirements."],
            ["Supply necessary content, materials, credentials and resources on time."],
            [
              "Ensure that all materials provided to Decbricks (copy, images, logos, data, access credentials) are legally authorised for use, and that supplying them for the project does not infringe anyone's rights.",
            ],
            [
              "Review deliverables and respond to requests for feedback, approvals and clarifications within the review period stated in the proposal (usually 5–8 days, or 7 days if none is stated). If we receive no response by the end of that period, we may treat the stage as approved and proceed.",
            ],
            ["Nominate a single point of contact for approvals."],
            ["Avoid using our services for unlawful, misleading or unauthorised activities."],
          ],
        },
        {
          type: "p",
          content: [
            "Delays caused by incomplete information, delayed feedback or approvals, or unavailable resources may shift agreed timelines.",
          ],
        },
        {
          type: "p",
          content: [
            "Clients are responsible for, and will indemnify Decbricks against, third-party claims arising from the materials they supply for a project.",
          ],
        },
      ],
    },
    {
      id: "payments-and-pricing",
      heading: "4. Payments and Pricing",
      blocks: [
        {
          type: "p",
          content: [
            "Project pricing, payment schedules and milestones will be communicated and agreed before work begins. Prices exclude applicable taxes unless stated otherwise.",
          ],
        },
        { type: "p", content: ["Unless otherwise agreed in writing:"] },
        {
          type: "ul",
          items: [
            [
              "An advance of 50% is due before work starts, and the remainder is due on delivery of the agreed milestones.",
            ],
            ["Invoices are payable within 7 days."],
            [
              "Late payments may pause project activities and may accrue interest at 1.5% per month.",
            ],
            [
              "Third-party costs (such as fonts, licences, hosting and media spend) are passed through at cost.",
            ],
            ["Work outside the original scope may be charged separately."],
            ["Any applicable taxes or transaction charges will be communicated where relevant."],
          ],
        },
        {
          type: "p",
          content: [
            "Specific payment and refund conditions may be included in individual project agreements or proposals.",
          ],
        },
      ],
    },
    {
      id: "project-execution-and-collaborations",
      heading: "5. Project Execution and Collaborations",
      blocks: [
        {
          type: "p",
          content: [
            "Decbricks works with a network of developers, designers, creative professionals and other independent contributors to deliver project requirements.",
          ],
        },
        {
          type: "p",
          content: [
            "Depending on project complexity, workload, timelines and specialised requirements, Decbricks may engage or invite external agencies, freelancers or individuals, including collaborators based outside India, to assist with specific aspects of a project.",
          ],
        },
        {
          type: "p",
          content: [
            "Decbricks remains responsible for coordinating the agreed scope of work and expects all collaborators to follow applicable confidentiality, security and project-related requirements. Decbricks is responsible for the work of its collaborators as for its own, and obtains written confidentiality and intellectual-property assignments from each of them.",
          ],
        },
        {
          type: "p",
          content: [
            "Portfolio projects shown on the website were delivered by Decbricks and its collaborators.",
          ],
        },
      ],
    },
    {
      id: "revisions-and-changes",
      heading: "6. Revisions and Changes",
      blocks: [
        {
          type: "p",
          content: [
            "Each project includes a defined number of revision rounds based on the project scope and overall engagement value:",
          ],
        },
        {
          type: "ul",
          items: [
            ["Standard Projects: Up to 2 rounds of revisions."],
            ["Premium Projects: Up to 3 rounds of revisions."],
          ],
        },
        {
          type: "p",
          content: [
            "The applicable revision allowance, and whether a project is treated as Standard or Premium, will be specified in the project proposal or Statement of Work before commencement. Any additional revisions or significant changes beyond the agreed scope may incur additional charges and require revised timelines.",
          ],
        },
      ],
    },
    {
      id: "intellectual-property",
      heading: "7. Intellectual Property",
      blocks: [
        { type: "p", content: ["Unless otherwise agreed in writing:"] },
        {
          type: "ul",
          items: [
            [
              "Clients retain ownership of the original materials, content and intellectual property they provide.",
            ],
            [
              "On receipt of full payment for a deliverable, Decbricks assigns to the client, worldwide and in perpetuity, all rights, including copyright, in the custom-developed deliverables for that engagement, and the assignment does not lapse through non-use. Until then, Decbricks retains ownership of the work in progress. Decbricks also grants the client a perpetual, worldwide, non-exclusive, royalty-free licence to use any Decbricks pre-existing materials incorporated in the deliverables, as part of them.",
            ],
            [
              "Decbricks retains ownership of its pre-existing tools, frameworks, code libraries, reusable components, methodologies, know-how and internal resources.",
            ],
            [
              "Decbricks may reuse general skills, techniques and anonymised lessons learned from an engagement.",
            ],
            [
              "Third-party software, libraries, fonts, plugins, stock media and other licensed materials remain subject to their respective licence terms. We will identify what we used on request.",
            ],
          ],
        },
        {
          type: "p",
          content: [
            "Decbricks may request permission to showcase completed projects in its portfolio, website or promotional materials. Client-specific confidential information will not be disclosed without appropriate authorisation.",
          ],
        },
      ],
    },
    {
      id: "third-party-services",
      heading: "8. Third-Party Services",
      blocks: [
        {
          type: "p",
          content: [
            "Certain projects may involve third-party platforms, hosting providers, APIs, payment gateways, software tools or other external services.",
          ],
        },
        {
          type: "p",
          content: [
            "Decbricks is not responsible for interruptions, policy changes, security incidents or service failures originating from third-party providers, although we will make reasonable efforts to assist clients in resolving project-related issues.",
          ],
        },
      ],
    },
    {
      id: "confidentiality",
      heading: "9. Confidentiality",
      blocks: [
        {
          type: "p",
          content: [
            "Both Decbricks and its clients agree to treat non-public business information, project details, credentials, documents and other confidential materials with reasonable care, and to use them only for the purposes of the project.",
          ],
        },
        {
          type: "p",
          content: [
            "Such information will not be disclosed to unauthorised parties except where necessary for project execution, required by law, authorised by the relevant party, or already public. These obligations continue after a project ends.",
          ],
        },
      ],
    },
    {
      id: "warranties-and-disclaimers",
      heading: "10. Warranties and Disclaimers",
      blocks: [
        {
          type: "p",
          content: [
            "We warrant that our services will be performed with reasonable skill and care and in line with the agreed requirements and professional standards.",
          ],
        },
        {
          type: "p",
          content: [
            "For 14 days after launch, Decbricks will fix, at no charge, defects where a deliverable does not work as specified in the statement of work. New features, content changes, and issues caused by third-party platforms or client edits are not defects and are quoted separately.",
          ],
        },
        {
          type: "p",
          content: [
            'Beyond that, and to the extent permitted by applicable law, the website and our services are provided "as is", and we disclaim all other warranties, including fitness for a particular purpose.',
          ],
        },
        {
          type: "p",
          content: [
            "We do not guarantee uninterrupted or error-free website availability, specific search engine rankings, advertising performance, business growth, revenue or other commercial outcomes.",
          ],
        },
      ],
    },
    {
      id: "limitation-of-liability",
      heading: "11. Limitation of Liability",
      blocks: [
        {
          type: "p",
          content: [
            "To the extent permitted by applicable law, Decbricks' total liability for any claim connected to the website or an engagement is limited to the fees paid to us for the engagement giving rise to the claim.",
          ],
        },
        {
          type: "p",
          content: [
            "Neither party is liable for indirect or consequential losses, including lost profits or data, arising from the use of our services or third-party platforms.",
          ],
        },
        {
          type: "p",
          content: [
            "Nothing in these Terms excludes or limits liability that cannot legally be excluded or limited.",
          ],
        },
      ],
    },
    {
      id: "termination",
      heading: "12. Termination",
      blocks: [
        {
          type: "p",
          content: [
            "Either party may end an engagement by giving 14 days' written notice for projects, or 30 days' written notice for retainers, in accordance with the applicable project agreement.",
          ],
        },
        { type: "p", content: ["Upon termination:"] },
        {
          type: "ul",
          items: [
            [
              "Outstanding payments for completed work and agreed expenses, including costs incurred up to the termination date, remain payable.",
            ],
            [
              "Decbricks will hand over completed deliverables that have been paid for up to that point.",
            ],
            ["Access to project resources may be withdrawn where appropriate."],
            ["Confidentiality obligations continue."],
            [
              "The 50% advance is non-refundable once work has started. If an engagement ends early, Decbricks invoices work completed and work in progress up to the termination date and credits the advance against that invoice. Any other refunds are handled according to the agreed payment and project terms.",
            ],
          ],
        },
        {
          type: "p",
          content: [
            "Decbricks may suspend or terminate services immediately in cases of overdue payment, misuse, unlawful activity, a request to work with infringing or unlawful material, or material breach of these Terms.",
          ],
        },
      ],
    },
    {
      id: "website-usage",
      heading: "13. Website Usage",
      blocks: [
        { type: "p", content: ["Users agree not to:"] },
        {
          type: "ul",
          items: [
            ["Attempt unauthorised access to our website or systems."],
            ["Distribute malicious software or harmful content."],
            ["Copy or reproduce website content without permission."],
            ["Misuse our contact forms or communication channels."],
            ["Engage in activities that interfere with the operation of our website."],
          ],
        },
      ],
    },
    {
      id: "privacy",
      heading: "14. Privacy",
      blocks: [
        {
          type: "p",
          content: [
            "We handle personal information as described in our ",
            { text: "Privacy Policy", href: "/privacy" },
            ". Where project materials are shared with collaborators, including those outside India, we share only what is needed for the work and require them to protect it under the confidentiality and security expectations in Section 5.",
          ],
        },
        {
          type: "p",
          content: [
            "If your project involves us processing personal data on your behalf (for example, your customers' data in an application we build), we will agree data-processing terms with you in the statement of work or a separate data-processing agreement.",
          ],
        },
      ],
    },
    {
      id: "changes-to-these-terms",
      heading: "15. Changes to These Terms",
      blocks: [
        {
          type: "p",
          content: [
            "Decbricks may update these Terms periodically to reflect changes in our services, business practices or legal requirements.",
          ],
        },
        {
          type: "p",
          content: [
            "Updated versions will be published on this page with a revised Last Updated date and apply from that date. For ongoing engagements, the version in force when the statement of work was signed applies to that engagement.",
          ],
        },
      ],
    },
    {
      id: "governing-law-and-disputes",
      heading: "16. Governing Law and Disputes",
      blocks: [
        {
          type: "p",
          content: [
            "These Terms, and every engagement with Decbricks, are governed by the laws of India.",
          ],
        },
        {
          type: "p",
          content: [
            "If a dispute arises, the parties will first try to resolve it through good-faith discussion for 30 days. If it remains unresolved:",
          ],
        },
        {
          type: "ul",
          items: [
            [
              "Clients based in India: the dispute is subject to the jurisdiction of the competent courts in Chennai, Tamil Nadu, India, subject to applicable law.",
            ],
            [
              "Clients based outside India: the dispute will be finally resolved by arbitration under the Arbitration and Conciliation Act, 1996, before a sole arbitrator appointed by agreement within 15 days of a notice of arbitration, failing which in accordance with that Act, seated in Chennai, Tamil Nadu, India. The language of the arbitration is English. The Madras High Court has supervisory jurisdiction over the arbitration, and either party may seek urgent interim relief from any competent court. Decbricks may also sue for unpaid fees in the competent courts at Chennai.",
            ],
          ],
        },
        {
          type: "p",
          content: [
            "Nothing in this section stops either party from seeking urgent protection of its confidential information or intellectual property from a court of competent jurisdiction.",
          ],
        },
      ],
    },
    {
      id: "clients-and-visitors-outside-india",
      heading: "17. Clients and Visitors Outside India",
      blocks: [
        {
          type: "p",
          content: [
            "Decbricks follows Indian law, and we aim to work smoothly with clients elsewhere. For international clients:",
          ],
        },
        {
          type: "ul",
          items: [
            [
              "Local mandatory rights. If you are a consumer, or the law of your country gives you rights that cannot be waived by contract, nothing in these Terms removes them. In that case, these Terms apply to the fullest extent your local law allows.",
            ],
            [
              "Currency, taxes and payment. Invoices are issued in the currency stated in the statement of work. You bear any withholding taxes, duties, bank charges and currency-conversion costs, and we will receive the full invoiced amount unless the statement of work says otherwise. Indian taxes, where applicable, are shown on the invoice.",
            ],
            [
              "Sanctions and export rules. Neither party will use the services in breach of applicable sanctions or export-control laws. We may decline or stop work where continuing would break such laws.",
            ],
            [
              "Language and notices. The English version of these Terms is the governing version. Formal notices are given by email to the addresses in the statement of work.",
            ],
            [
              "Your local compliance. You are responsible for making sure that what we build for you (for example, cookie notices, accessibility, consumer-law disclosures or sector rules in your market) meets the requirements where your users are, unless the statement of work says we will handle a specific item.",
            ],
            [
              "Time zones and timelines. Dates and deadlines follow India Standard Time unless the statement of work says otherwise.",
            ],
          ],
        },
      ],
    },
    {
      id: "general",
      heading: "18. General",
      blocks: [
        {
          type: "ul",
          items: [
            [
              "Entire agreement. These Terms and the signed statement of work are the whole agreement for an engagement and replace earlier discussions about it.",
            ],
            [
              "Severability. If a part of these Terms is found unenforceable, the rest stays in force.",
            ],
            ["No waiver. Not enforcing a right straight away does not give it up."],
            [
              "Assignment. Neither party may transfer an engagement to someone else without the other's written consent, except to a successor of the whole business.",
            ],
            [
              "Events beyond our control. Neither party is liable for delay or failure caused by events outside its reasonable control (such as natural disasters, power or internet outages, government action or third-party platform failures), provided it tells the other promptly and tries to limit the effect. Payment obligations for work already done continue.",
            ],
            [
              "Independent parties. Nothing here makes either party the partner, employee or agent of the other.",
            ],
          ],
        },
      ],
    },
    {
      id: "contact-us",
      heading: "19. Contact Us",
      blocks: [
        {
          type: "p",
          content: [
            "For questions, clarifications or concerns regarding these Terms of Service, contact us through the ",
            { text: "contact form", href: "/contact" },
            " on our website or at:",
          ],
        },
        {
          type: "p",
          content: [
            "Email: ",
            { text: "hello@decbricks.com", href: "mailto:hello@decbricks.com" },
          ],
        },
        {
          type: "p",
          content: [
            "Website: ",
            { text: "https://decbricks.com", href: "https://decbricks.com" },
          ],
        },
      ],
    },
  ],
};

export const PRIVACY_DOCUMENT: LegalDocument = {
  slug: "privacy",
  title: "Privacy Policy",
  metaTitle: "Privacy Policy — Decbricks",
  metaDescription:
    "How Decbricks LLP collects, uses, shares, and protects personal data under Indian law including the DPDP Act, 2023.",
  lastUpdated: "8th December, 2026",
  intro: [
    [
      "This policy explains what personal data the Decbricks website collects, why we collect it, and the choices you have. It should be read together with our ",
      { text: "Terms of Service", href: "/terms" },
      ".",
    ],
    [
      'Decbricks is based in India and handles personal data under Indian law: the Information Technology Act, 2000 and its rules, and the Digital Personal Data Protection Act, 2023 (the "DPDP Act") as its provisions come into force. Section 11 explains what this means if you are outside India.',
    ],
  ],
  companionLabel: "Companion terms",
  companionTitle: "Terms of Service",
  companionHref: "/terms",
  sections: [
    {
      id: "who-we-are-and-how-to-reach-us",
      heading: "1. Who we are and how to reach us",
      blocks: [
        {
          type: "p",
          content: [
            '"Decbricks", "we", "us" and "our" mean Decbricks LLP, a Limited Liability Partnership registered in India and based in Chennai, India, which operates decbricks.com. We decide why and how your personal data is processed, which makes us the Data Fiduciary under the DPDP Act.',
          ],
        },
        {
          type: "p",
          content: [
            "Privacy questions and grievances go to our designated contact (Grievance Contact, Decbricks): ",
            { text: "99507 64003", href: "tel:+919950764003" },
            ", ",
            { text: "hello@decbricks.com", href: "mailto:hello@decbricks.com" },
            ".",
          ],
        },
      ],
    },
    {
      id: "data-we-collect",
      heading: "2. Data we collect",
      blocks: [
        {
          type: "p",
          content: ["We collect only what each feature below needs."],
        },
        {
          type: "ul",
          items: [
            [
              "Contact form (name, business email, company, website, country, service required, estimated budget, project timeline, your message, and your consent to submit): sent through the form service Formspark (submit-form.com), which delivers it as an email to our team inbox. The form service stores submissions and may run spam checks on what you send.",
            ],
            [
              "Booking a call (when the booking widget is enabled): the scheduling service Cal.com processes the name, email and any details you enter to create the meeting.",
            ],
            [
              "Cookies and similar storage: we use only essential cookies and similar storage that the site needs to work. We also use optional analytics cookies (such as the _ga cookies set through Google Tag Manager) to understand how the site is used. They are set only if you accept them in the cookie banner; if you decline or withdraw, no analytics cookies are set. We do not use advertising cookies.",
            ],
            [
              "Server logs: our hosting provider, Vercel, records standard request data (page requested, approximate IP address, timestamp, browser type) to operate and secure the site.",
            ],
          ],
        },
        {
          type: "p",
          content: [
            "If you become a client, the materials you share for your project (content, files, credentials, business data) are handled under your statement of work and the confidentiality terms in our ",
            { text: "Terms of Service", href: "/terms" },
            ", in addition to this policy.",
          ],
        },
      ],
    },
    {
      id: "why-we-use-it-and-on-what-basis",
      heading: "3. Why we use it, and on what basis",
      blocks: [
        {
          type: "ul",
          items: [
            [
              "Enquiries and bookings: to respond to you and prepare proposals. We rely on your consent, which you give by submitting the form or booking a slot, and on your voluntary provision of the data for that purpose.",
            ],
            [
              "Essential cookies and server logs: to keep the site working and secure, as part of our duty to maintain reasonable security safeguards.",
            ],
            [
              "Optional analytics: to understand how the site is used (pages visited, approximate location, device type), only if you accept analytics cookies in the cookie banner. We rely on your consent, which you can withdraw at any time.",
            ],
          ],
        },
        {
          type: "p",
          content: [
            "We do not use your data for any purpose beyond those above without asking you first.",
          ],
        },
      ],
    },
    {
      id: "who-we-share-it-with",
      heading: "4. Who we share it with",
      blocks: [
        { type: "p", content: ["We share data only with:"] },
        {
          type: "ul",
          items: [
            [
              "the service providers (processors) named in Section 2, which handle form delivery, scheduling and hosting;",
            ],
            [
              "Google, as the analytics provider, when you accept optional analytics cookies;",
            ],
            [
              "collaborators we engage on a client project, who are bound by confidentiality and security requirements and receive only what the work needs; and",
            ],
            ["government authorities or courts where the law requires it."],
          ],
        },
        {
          type: "p",
          content: [
            "We do not sell personal data, and we do not share it for targeted advertising. Our current processors and their regions are Formspark (European Union: data stored in Ireland and Germany), Cal.com (United States), Vercel (United States, with a global edge network), and Google (Google Analytics, only when you accept analytics cookies: United States).",
          ],
        },
      ],
    },
    {
      id: "how-long-we-keep-it",
      heading: "5. How long we keep it",
      blocks: [
        {
          type: "ul",
          items: [
            [
              "Enquiry form submissions and booking records are kept for 12 months so we can follow up and keep a record of our correspondence. Our form service stores each submission until we delete it; a deleted submission stays recoverable in the service for about 30 days before it is erased for good.",
            ],
            ["Server logs are kept for 12 months."],
            [
              "Optional analytics data is kept by Google under its own retention setting when you accept analytics cookies.",
            ],
          ],
        },
        {
          type: "p",
          content: [
            "When the purpose is served and no law requires us to keep the data, we erase it. Invoice and tax records for clients are kept for as long as the law requires.",
          ],
        },
      ],
    },
    {
      id: "your-rights",
      heading: "6. Your rights",
      blocks: [
        {
          type: "p",
          content: [
            "The rights below follow the Digital Personal Data Protection Act, 2023, whose rights provisions are not yet fully in force; we honour them voluntarily now. You can:",
          ],
        },
        {
          type: "ul",
          items: [
            [
              "ask for a summary of the personal data we hold about you and how it is processed;",
            ],
            ["ask us to correct, complete or update it;"],
            ["ask us to erase it;"],
            [
              "withdraw your consent at any time (for example, for an enquiry you have submitted), which will not affect processing already done on the basis of your consent;",
            ],
            [
              "nominate another person to exercise these rights for you if you die or become unable to do so; and",
            ],
            ["raise a grievance with us."],
          ],
        },
        {
          type: "p",
          content: [
            "Write to ",
            { text: "hello@decbricks.com", href: "mailto:hello@decbricks.com" },
            " or use the ",
            { text: "contact form", href: "/contact" },
            ". We will acknowledge your request within 7 days and resolve it within 30 days. If you are not satisfied with our response, you may complain to the Data Protection Board of India.",
          ],
        },
      ],
    },
    {
      id: "transfers-outside-india",
      heading: "7. Transfers outside India",
      blocks: [
        {
          type: "p",
          content: [
            "Our processors operate in the United States (Cal.com, Vercel, which also serves content through a global edge network, and Google Analytics when you accept analytics cookies) and in the European Economic Area (Formspark, which stores data in Ireland and Germany). Where your data leaves India, we transfer it only to providers that protect it under contractual safeguards, including data processing agreements with each processor, and not to any country the Government of India has restricted.",
          ],
        },
      ],
    },
    {
      id: "security",
      heading: "8. Security",
      blocks: [
        {
          type: "p",
          content: [
            "The site is served over HTTPS, form submissions use encrypted transport, and access to our inbox and booking dashboard is protected by access controls and reasonable technical and organisational security measures. If a personal data breach affects you, we will notify you and the Data Protection Board of India as the law requires.",
          ],
        },
        {
          type: "p",
          content: [
            "No online service is perfectly secure, so please do not send sensitive information (government ID numbers, payment card details, health data, passwords) through the contact form.",
          ],
        },
      ],
    },
    {
      id: "children",
      heading: "9. Children",
      blocks: [
        {
          type: "p",
          content: [
            "This website is aimed at businesses and is not directed at children. In India, a child is anyone under 18. We do not knowingly collect data from children, and we do not offer a way to give the parental consent that would be required. If you believe a child has submitted data to us, contact us and we will delete it.",
          ],
        },
      ],
    },
    {
      id: "changes-to-this-policy",
      heading: "10. Changes to this policy",
      blocks: [
        {
          type: "p",
          content: [
            "We update this policy when our processing changes. The version on this page, with its Last Updated date, is the current one. If a change affects how we use data you have already given us, we will ask for your consent again where the law requires it.",
          ],
        },
      ],
    },
    {
      id: "if-you-are-outside-india",
      heading: "11. If you are outside India",
      blocks: [
        {
          type: "p",
          content: [
            "Decbricks follows Indian law and applies the same practices to everyone who uses our site. If you are in another country, the following also applies:",
          ],
        },
        {
          type: "ul",
          items: [
            [
              "Where your data goes. When you submit a form or book a call, your data is sent to India and to the processors in Section 4, whose locations are listed there. By submitting, you understand your data will be processed in those places.",
            ],
            [
              "Rights in your country. The laws where you live may give you rights similar to those in Section 6, such as access, correction, deletion, objection, portability, and withdrawal of consent. Send your request to ",
              { text: "hello@decbricks.com", href: "mailto:hello@decbricks.com" },
              " and we will handle it under the law that applies to you, as far as we are able. You may also complain to your local data-protection authority.",
            ],
            [
              "Legal basis. Where your local law requires a legal basis, we rely on your consent, or on taking steps at your request before a contract.",
            ],
            [
              "Safeguards for transfers. Where your local law requires a safeguard for sending data abroad, we use appropriate contractual, confidentiality and data protection safeguards with the processors involved.",
            ],
            [
              "Client data. If we handle personal data for you as a client, we act on your instructions and will agree data-processing terms with you.",
            ],
            [
              "No sale of data. We do not sell personal data or share it for targeted advertising, in the sense those terms are used in laws such as California's.",
            ],
          ],
        },
      ],
    },
    {
      id: "contact",
      heading: "12. Contact",
      blocks: [
        {
          type: "p",
          content: [
            "Questions, requests and grievances about this policy: ",
            { text: "hello@decbricks.com", href: "mailto:hello@decbricks.com" },
            ", or through the ",
            { text: "contact form", href: "/contact" },
            " at decbricks.com.",
          ],
        },
      ],
    },
  ],
};
