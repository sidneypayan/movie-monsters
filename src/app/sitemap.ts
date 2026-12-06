import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { SITE_URL } from '@/lib/seo'

// Regenerate the sitemap at most once per hour
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })

  const published = { _status: { equals: 'published' } } as const
  const [articles, dossiers, categories] = await Promise.all([
    payload.find({ collection: 'articles', where: published, locale: 'fr', limit: 5000, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'dossiers', where: published, locale: 'fr', limit: 5000, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'categories', locale: 'fr', limit: 200, depth: 0, select: { slug: true, updatedAt: true } }),
  ])

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/articles`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/dossiers`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/books`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/about`, changeFrequency: 'yearly', priority: 0.4 },
  ]

  const toEntries = (docs: { slug?: string | null; updatedAt: string }[], prefix: string, priority: number) =>
    docs
      .filter((doc) => doc.slug)
      .map((doc) => ({
        url: `${SITE_URL}/${prefix}/${doc.slug}`,
        lastModified: new Date(doc.updatedAt),
        changeFrequency: 'monthly' as const,
        priority,
      }))

  return [
    ...staticPages,
    ...toEntries(articles.docs, 'articles', 0.9),
    ...toEntries(dossiers.docs, 'dossiers', 0.9),
    ...toEntries(categories.docs, 'category', 0.6),
  ]
}
