import type { LegalSection } from "@/lib/legal";
import { CONTACT_EMAIL } from "@/lib/site";

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    heading: "Accepting these terms",
    paragraphs: [
      "By creating an account or using HRMony you agree to these terms. If you use HRMony on behalf of an organization, you confirm that you are allowed to accept them for that organization.",
      "If you do not agree, please do not create an account or use the service.",
    ],
  },
  {
    id: "the-service",
    heading: "The service",
    paragraphs: ["HRMony is a web application that helps organizations manage their people. Depending on the plan, it includes:"],
    items: [
      "Employee records and organization settings",
      "Attendance and shifts",
      "Leave requests and approvals",
      "Payroll",
      "Support tickets",
      "AI-assisted hiring, including resume screening",
    ],
  },
  {
    id: "accounts",
    heading: "Accounts",
    paragraphs: [
      "A new organization is reviewed and approved before its workspace opens. We may decline or pause a request.",
      "Keep your sign-in details safe and do not share them. You are responsible for activity under your account.",
      "The administrator of an organization is responsible for the users they add and for the roles and access those users are given.",
    ],
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    paragraphs: ["When using HRMony you agree not to:"],
    items: [
      "Break the law or use the service to harm or harass anyone",
      "Try to access another organization's data or any account that is not yours",
      "Interfere with the service, probe it for weaknesses without permission, or overload it",
      "Upload content you have no right to use",
    ],
  },
  {
    id: "customer-data",
    heading: "Your organization's data",
    paragraphs: [
      "The organization owns the employee, candidate and other data it enters into HRMony and is responsible for it. That includes having the right to use that data and to share it with HRMony for the purposes described in the Privacy Policy.",
      "We process this data to provide the service to your organization.",
    ],
  },
  {
    id: "ai-hiring",
    heading: "AI-assisted hiring",
    paragraphs: [
      "AI screening results and summaries are decision support. They can be wrong or incomplete. People in your organization make the hiring decisions and are responsible for them, and for following the rules that apply to their hiring.",
    ],
  },
  {
    id: "availability",
    heading: "Availability and changes to the service",
    paragraphs: [
      "HRMony is provided as is. We work to keep it running, but we cannot promise it will always be available or free of errors.",
      "We may add, change or remove features over time.",
    ],
  },
  {
    id: "ending",
    heading: "Ending your use",
    paragraphs: [
      "An organization may stop using HRMony at any time. We may suspend or close an account that breaks these terms or puts the service or other users at risk.",
    ],
  },
  {
    id: "changes",
    heading: "Changes to these terms",
    paragraphs: [
      "We may update these terms. The date at the top of this page shows when they last changed. If you keep using HRMony after an update, you accept the new terms.",
    ],
  },
  {
    id: "contact",
    heading: "Contact",
    paragraphs: [`Questions about these terms can be sent to ${CONTACT_EMAIL}.`],
  },
];
