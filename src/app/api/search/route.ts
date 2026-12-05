import { getPayload, type Where } from 'payload'
import config from '@/payload.config'
import { NextResponse } from 'next/server'

export type SearchResult = {
  id: number
  collection: 'articles' | 'dossiers'
  title: string
  slug: string
  excerpt: string | null
  category: string | null
  image: string | null
}

const toResult = (collection: SearchResult['collection']) => (doc: Record<string, unknown>): SearchResult => {
  const image = doc.featuredImage as { url?: string | null } | null | undefined
  const category = doc.category as { name?: string | null } | null | undefined
  return {
    id: doc.id as number,
    collection,
    title: (doc.title as string) ?? '',
    slug: (doc.slug as string) ?? '',
    excerpt: (doc.excerpt as string | null) ?? null,
    category: typeof category === 'object' ? category?.name ?? null : null,
    image: typeof image === 'object' ? image?.url ?? null : null,
  }
}

/** Published articles + dossiers whose title or excerpt contains `q` (2+ characters). */
export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 100)

  if (query.length < 2) {
    return NextResponse.json({ docs: [], totalDocs: 0 })
  }

  const payload = await getPayload({ config })

  const where: Where = {
    and: [
      { _status: { equals: 'published' } },
      { or: [{ title: { contains: query } }, { excerpt: { contains: query } }] },
    ],
  }

  // Only what a results list needs (the full documents include the whole article body)
  const select = { title: true, slug: true, excerpt: true, featuredImage: true, category: true } as const
  const common = { where, locale: 'fr' as const, limit: 10, depth: 1, sort: '-publishedDate', select }

  const [articles, dossiers] = await Promise.all([
    payload.find({ collection: 'articles', ...common }),
    payload.find({ collection: 'dossiers', ...common }),
  ])

  return NextResponse.json({
    docs: [
      ...dossiers.docs.map((d) => toResult('dossiers')(d as unknown as Record<string, unknown>)),
      ...articles.docs.map((d) => toResult('articles')(d as unknown as Record<string, unknown>)),
    ],
    totalDocs: articles.totalDocs + dossiers.totalDocs,
  })
}
