import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Personal, browser-stored data and the JSON API: nothing for search results.
      // Query-string URLs (map tabs/selections, glossary filters) are either served by a
      // dynamic function or duplicate a prerendered page; the sitemap lists the canonical ones.
      disallow: ['/api/', '/my-creatures', '/*?'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
