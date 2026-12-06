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
import type { Dossier } from '@/payload-types'
import TwoToneTitle from '@/components/TwoToneTitle'

interface DossierPageProps {
  slug: string
  isPreview?: boolean
}

export default async function DossierPage({ slug, isPreview }: DossierPageProps) {
  const payload = await getPayload({ config })

  // Fetch the dossier — skip status filter in preview mode
  const where: Where = { slug: { equals: slug } }
  if (!isPreview) {
    where._status = { equals: 'published' }
  }

  const { docs: dossiers } = await payload.find({
    collection: 'dossiers',
    where,
    locale: 'fr',
    limit: 1,
    draft: isPreview || undefined,
  })

  const dossier = dossiers[0]

  if (!dossier) {
    notFound()
  }

  const featuredImage = typeof dossier.featuredImage === 'object' && dossier.featuredImage !== null
    ? dossier.featuredImage
    : null

  const category = typeof dossier.category === 'object' && dossier.category !== null
    ? dossier.category
    : null

  const author = typeof dossier.author === 'object' && dossier.author !== null
    ? dossier.author
    : null

  // Fetch related dossiers from the same category
  const { docs: relatedDossiers } = await payload.find({
    collection: 'dossiers',
    where: {
      category: { equals: category?.id },
      _status: { equals: 'published' },
      id: { not_equals: dossier.id },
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
        title={dossier.title}
        excerpt={excerptRepeatsContent(dossier.excerpt, dossier.content) ? null : dossier.excerpt}
        publishedDate={dossier.publishedDate}
        readingTime={readingTimeMinutes(dossier.content)}
        authorName={author?.name}
        category={category}
        image={featuredImage}
      />

      {/* Dossier Content */}
      <div className="container mx-auto px-4 pt-12 pb-16 max-w-3xl relative z-10">
        <div className="post-body prose prose-invert prose-xl max-w-none">
          <RichText
            content={dossier.content}
            gallery={{
              images: dossier.galleryImages,
              columns: dossier.galleryColumns,
            }}
          />
        </div>

        {/* Share Buttons */}
        <div className="mt-16 pt-8 border-t border-dark-border">
          <h3 className="text-xl font-light mb-6 text-text-primary uppercase tracking-wider">
            {'Partager ce dossier'.split(' ').map((word, i, arr) => {
              const isLastWord = i === arr.length - 1
              return (
                <span key={i} className={isLastWord ? 'text-accent-red' : ''}>
                  {word}{i < arr.length - 1 ? ' ' : ''}
                </span>
              )
            })}
          </h3>
          <ShareButtons
            url={`${SITE_URL}/dossiers/${dossier.slug}`}
            title={dossier.title || ''}
          />
        </div>

        {!isPreview && <PostNav collection="dossiers" currentId={dossier.id} publishedDate={dossier.publishedDate} />}
      </div>

      {/* Related Dossiers */}
      {relatedDossiers.length > 0 && (
        <section className="py-12 md:py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gothic-purple/10 to-transparent" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-10 md:mb-16 max-w-4xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-light text-text-primary neo-gothic-title mb-6 text-center">
                {category ? <><TwoToneTitle text="Dans la même catégorie" /><span className="block mt-3 font-display text-lg md:text-xl tracking-[0.2em] text-accent-red-light">{category.name}</span></> : <TwoToneTitle text="Dossiers similaires" />}
              </h2>
              <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-accent-red to-transparent mx-auto rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {relatedDossiers.map((relatedDossier) => (
                <ArticleCard
                  key={relatedDossier.id}
                  article={relatedDossier as Dossier}
                  routePrefix="dossiers"
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
