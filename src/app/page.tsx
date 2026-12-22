import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/LandingPage';
import { SITE_URL } from '@/lib/site';

// Static page, regenerated at most hourly. The superadmin Plans page also
// triggers an immediate refresh through /api/revalidate-plans.
export const revalidate = 3600;

const title = 'HRMony: HR management with AI hiring';
const description =
  'Attendance, leave, shifts, payroll, tickets and AI-assisted hiring in one place. HRMony helps HR teams spend time on people, not paperwork.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: 'HRMony', title, description },
  twitter: { card: 'summary_large_image', title, description },
};

export default function Home() {
  return <LandingPage />;
}
