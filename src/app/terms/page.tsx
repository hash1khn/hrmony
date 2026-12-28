import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { TERMS_SECTIONS } from "@/lib/legalTerms";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using HRMony, the HR management service with AI-assisted hiring.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms explain the rules for using HRMony. Please read them before creating an account."
      sections={TERMS_SECTIONS}
    />
  );
}
