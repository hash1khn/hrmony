import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/pricing'],
      disallow: ['/admin', '/hr-manager', '/employee', '/superadmin', '/api'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
