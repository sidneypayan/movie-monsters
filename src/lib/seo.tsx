import { cache } from 'react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Article, Dossier, Media, User } from '@/payload-types'
import { META_DESCRIPTION_MAX, truncateText } from '@/lib/text'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://movie-monsters.com').replace(/\/$/, '')
export const SITE_NAME = 'Movie Monsters'
export const SITE_DESCRIPTION =
  "À la découverte de l'âge d'or du cinéma d'horreur et fantastique : critiques, dossiers et analyses de films de monstres."

type Post = Article | Dossier
type PostCollection = 'articles' | 'dossiers'

/** Returns the media object if the relation is populated, otherwise null. */
export function asMedia(value: unknown): Media | null {
  return typeof value === 'object' && value !== null && 'url' in value ? (value as Media) : null
}

/** Best image for social sharing: the `hero` size (1920px) when available, else the original. */
export function socialImage(media: Media | null) {
  if (!media) return undefined
  // A size that wasn't generated still has a url ending in "/null": require a filename.
  const hero = media.sizes?.hero?.filename && media.sizes.hero.url ? media.sizes.hero : null
  const url = hero?.url || media.url
  if (!url) return undefined
  return {
    url,
    width: (hero ? hero.width : media.width) ?? undefined,
    height: (hero ? hero.height : media.height) ?? undefined,
    alt: media.alt || undefined,
  }
}

/** Fetches a published article/dossier by slug. Cached per request so metadata and page share one query. */
export const getPublishedPost = cache(async (collection: PostCollection, slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection,
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    locale: 'fr',
    limit: 1,
    depth: 1,
  })
  return (docs[0] as Post | undefined) ?? null
})

export function postMetadata(post: Post | null, path: string): Metadata {
  if (!post) return { title: 'Page introuvable', robots: { index: false } }

  const title = post.metaTitle || post.title
  const description = post.metaDescription || truncateText(post.excerpt, META_DESCRIPTION_MAX) || SITE_DESCRIPTION
  const image = socialImage(asMedia(post.metaImage) || asMedia(post.featuredImage))
  const author = typeof post.author === 'object' && post.author ? (post.author as User).name : undefined

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title,
      description,
      publishedTime: post.publishedDate || undefined,
      modifiedTime: post.updatedAt,
      authors: author ? [author] : undefined,
      images: image ? [image] : undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image.url] : undefined,
    },
  }
}

/** schema.org Article data for Google rich results. */
export function postJsonLd(post: Post, path: string) {
  const image = socialImage(asMedia(post.metaImage) || asMedia(post.featuredImage))
  const author = typeof post.author === 'object' && post.author ? (post.author as User).name : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription || truncateText(post.excerpt, META_DESCRIPTION_MAX) || undefined,
    image: image ? [image.url] : undefined,
    datePublished: post.publishedDate || post.createdAt,
    dateModified: post.updatedAt,
    author: author ? { '@type': 'Person', name: author } : undefined,
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}${path}`,
    inLanguage: 'fr-FR',
  }
}

/** Renders JSON-LD safely (escapes `<` to avoid breaking out of the script tag). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
