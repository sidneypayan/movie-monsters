import ArticlePage from '@/components/ArticlePage'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { draftMode } from 'next/headers'
import type { Metadata } from 'next'
import { getPublishedPost, postMetadata, postJsonLd, JsonLd } from '@/lib/seo'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

interface ArticlePageRouteProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: ArticlePageRouteProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getPublishedPost('articles', slug)
  return postMetadata(article, `/articles/${slug}`)
}

export default async function FrontendArticlePage({ params }: ArticlePageRouteProps) {
  const { slug } = await params
  const { isEnabled: isPreview } = await draftMode()
  const article = isPreview ? null : await getPublishedPost('articles', slug)
  return (
    <>
      {article && <JsonLd data={postJsonLd(article, `/articles/${slug}`)} />}
      <ArticlePage slug={slug} isPreview={isPreview} />
    </>
  )
}

export async function generateStaticParams() {
  const payload = await getPayload({ config })

  const { docs: articles } = await payload.find({
    collection: 'articles',
    where: {
      _status: { equals: 'published' },
    },
    locale: 'fr',
    limit: 1000,
  })

  return articles
    .filter((article) => article.slug)
    .map((article) => ({
      slug: article.slug,
    }))
}
