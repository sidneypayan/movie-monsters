import { getPayload, type Where } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import RichText from '@/components/RichText'
import PostHeader from '@/components/PostHeader'
import PostNav from '@/components/PostNav'
import { readingTimeMinutes } from '@/lib/readingTime'
import { SITE_URL } from '@/lib/seo'
import { excerptRepeatsContent } from '@/lib/text'
import ShareButtons from '@/components/ShareButtons'
import ReadingProgress from '@/components/ReadingProgress'
import PreviewBanner from '@/components/PreviewBanner'
import RefreshRouteOnSave from '@/components/RefreshRouteOnSave'

import ArticleCard from '@/components/ArticleCard'
import type { Article } from '@/payload-types'
import TwoToneTitle from '@/components/TwoToneTitle'

interface ArticlePageProps {
  slug: string
  isPreview?: boolean
}

export default async function ArticlePage({ slug, isPreview }: ArticlePageProps) {
  const payload = await getPayload({ config })

  // Fetch the article — skip status filter in preview mode
  const where: Where = { slug: { equals: slug } }
  if (!isPreview) {
    where._status = { equals: 'published' }
  }

  const { docs: articles } = await payload.find({
    collection: 'articles',
    where,
    locale: 'fr',
    limit: 1,
    draft: isPreview || undefined,
  })

  const article = articles[0]

  if (!article) {
    notFound()
  }

  const featuredImage = typeof article.featuredImage === 'object' && article.featuredImage !== null
    ? article.featuredImage
    : null

  const category = typeof article.category === 'object' && article.category !== null
    ? article.category
    : null

  const author = typeof article.author === 'object' && article.author !== null
    ? article.author
    : null

  // Fetch related articles from the same category
  const { docs: relatedArticles } = await payload.find({
    collection: 'articles',
    where: {
      category: { equals: category?.id },
      _status: { equals: 'published' },
      id: { not_equals: article.id },
    },
    locale: 'fr',
    limit: 3,
    sort: '-publishedDate',
  })

  return (
    <article className="bg-dark-bg min-h-screen">
      <ReadingProgress />
      {isPreview && <PreviewBanner />}
      {isPreview && <RefreshRouteOnSave />}
      <PostHeader
        title={article.title}
        excerpt={excerptRepeatsContent(article.excerpt, article.content) ? null : article.excerpt}
        publishedDate={article.publishedDate}
        readingTime={readingTimeMinutes(article.content)}
        authorName={author?.name}
        category={category}
        image={featuredImage}
      />

      {/* Article Content */}
      <div className="container mx-auto px-4 pt-12 pb-16 max-w-3xl relative z-10">
        <div className="post-body prose prose-invert prose-xl max-w-none">
          <RichText
            content={article.content}
            gallery={{
              images: article.galleryImages,
              columns: article.galleryColumns,
            }}
          />
        </div>

        {/* Share Buttons */}
        <div className="mt-16 pt-8 border-t border-dark-border">
          <h3 className="text-xl font-light mb-6 text-text-primary uppercase tracking-wider">
            {'Partager cet article'.split(' ').map((word, i, arr) => {
              const isLastWord = i === arr.length - 1
              return (
                <span key={i} className={isLastWord ? 'text-accent-red' : ''}>
                  {word}{i < arr.length - 1 ? ' ' : ''}
                </span>
              )
            })}
          </h3>
          <ShareButtons
            url={`${SITE_URL}/articles/${article.slug}`}
            title={article.title || ''}
          />
        </div>

        {!isPreview && <PostNav collection="articles" currentId={article.id} publishedDate={article.publishedDate} />}
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="py-12 md:py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gothic-purple/10 to-transparent" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-10 md:mb-16 max-w-4xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-light text-text-primary neo-gothic-title mb-6 text-center">
                {category ? <><TwoToneTitle text="Dans la même catégorie" /><span className="block mt-3 font-display text-lg md:text-xl tracking-[0.2em] text-accent-red-light">{category.name}</span></> : <TwoToneTitle text="Articles similaires" />}
              </h2>
              <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-accent-red to-transparent mx-auto rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {relatedArticles.map((relatedArticle) => (
                <ArticleCard
                  key={relatedArticle.id}
                  article={relatedArticle as Article}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
