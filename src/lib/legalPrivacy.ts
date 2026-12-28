import type { LegalSection } from "@/lib/legal";
import { CONTACT_EMAIL } from "@/lib/site";

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "who-we-are",
    heading: "Who we are",
    paragraphs: [
      "HRMony is an HR management service with AI-assisted hiring. This policy explains what information the service handles and how it is used.",
    ],
  },
  {
    id: "what-we-collect",
    heading: "What we collect",
    paragraphs: ["HRMony handles three kinds of information."],
    items: [
      "Account data: your name, email address, optional phone number, your organization's name, and your password, which is stored hashed and not in readable form.",
      "Workspace data entered by your organization: employee records, attendance, leave, payroll, documents, support tickets, and candidate resumes with their screening results.",
      "Technical data: sign-in sessions that keep you signed in and let the service recognise your requests.",
    ],
  },
  {
    id: "how-we-use",
    heading: "How we use it",
    paragraphs: ["We use this information to:"],
    items: [
      "Run the service for your organization",
      "Review new organizations before their workspace opens",
      "Send account emails, such as a password reset",
      "Run AI screening of resumes when your organization asks for it",
    ],
  },
  {
    id: "who-sees-it",
    heading: "Who can see it",
    paragraphs: [
      "People in the same organization see workspace data according to their role. An employee, an HR manager and an administrator see different things.",
      "HRMony staff look at data only as needed to run and support the service. Service providers that host the application process data on our behalf. We do not sell personal information.",
    ],
  },
  {
    id: "your-choices",
    heading: "Your choices",
    paragraphs: [
      "For workspace data such as your employee record, attendance or payroll, ask your organization's administrator first, because the organization controls that data.",
      `For your account data, or if you are unsure who to ask, write to ${CONTACT_EMAIL}.`,
    ],
  },
  {
    id: "security",
    heading: "Security",
    paragraphs: [
      "Passwords are stored hashed. Access inside an organization is limited by role, and one organization cannot see another organization's data.",
      "No online service is completely secure, so please keep your sign-in details private.",
    ],
  },
  {
    id: "changes",
    heading: "Changes to this policy",
    paragraphs: [
      "We may update this policy. The date at the top of this page shows when it last changed.",
    ],
  },
  {
    id: "contact",
    heading: "Contact",
    paragraphs: [`Questions about privacy can be sent to ${CONTACT_EMAIL}.`],
  },
];
