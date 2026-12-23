import type { MetadataRoute } from 'next'
import { services, site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: 'monthly', priority: 1 },
    ...services.map((s) => ({
      url: `${site.url}/services/${s.id}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: `${site.url}/privacy`, changeFrequency: 'yearly', priority: 0.1 },
  ]
}
