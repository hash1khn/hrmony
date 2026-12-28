import type { MetadataRoute } from 'next';
import { LEGAL_LINKS } from '@/lib/legal';
import { SITE_URL } from '@/lib/site';

const LEGAL_PATHS: string[] = LEGAL_LINKS.map((l) => l.href);

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/pricing', '/signup', '/login', ...LEGAL_PATHS].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: LEGAL_PATHS.includes(path) ? 'yearly' : path === '' || path === '/pricing' ? 'weekly' : 'monthly',
    priority: LEGAL_PATHS.includes(path) ? 0.3 : path === '' ? 1 : path === '/pricing' ? 0.8 : 0.4,
  }));
}
