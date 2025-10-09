import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to admin dashboard since we only have admin role pages developed
  redirect('/admin');
}
