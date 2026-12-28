import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { PRIVACY_SECTIONS } from "@/lib/legalPrivacy";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information HRMony handles, how it is used and who can see it.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information HRMony handles, how it is used and who can see it."
      sections={PRIVACY_SECTIONS}
    />
  );
}
