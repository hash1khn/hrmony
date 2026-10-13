import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/LandingPage';

export const metadata: Metadata = {
  title: 'HRMony - AI Powered HR Management System',
  description:
    'Attendance, leave, shifts, tickets and AI-assisted hiring in one place. HRMony helps HR teams spend time on people, not paperwork.',
};

export default function Home() {
  return <LandingPage />;
}
