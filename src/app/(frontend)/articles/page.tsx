import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import ArticlesBrowser from '@/components/ArticlesBrowser'
import type { Article } from '@/payload-types'
import { META_DESCRIPTION_MAX, truncateText } from '@/lib/text'
import TitleDivider from '@/components/TitleDivider'
import TwoToneTitle from '@/components/TwoToneTitle'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

const description = "Toutes les chroniques de Movie Monsters : films de monstres, d'épouvante et de science-fiction de l'âge d'or."

export const metadata: Metadata = {
  title: 'Tous les articles',
  description,
  alternates: { canonical: '/articles' },
  openGraph: { url: '/articles', title: 'Tous les articles', description },
}

/**
 * Keeps only what a card displays: the whole list is sent to the browser for
 * filtering, and full media documents (sizes, focal point…) would weigh it down.
 */
function toCard(article: Partial<Article>): Article {
  const image = typeof article.featuredImage === 'object' && article.featuredImage ? article.featuredImage : null
  const category = typeof article.category === 'object' && article.category ? article.category : null
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: truncateText(article.excerpt, META_DESCRIPTION_MAX),
    publishedDate: article.publishedDate,
    featuredImage: image ? { id: image.id, url: image.url, alt: image.alt } : null,
    category: category ? { id: category.id, name: category.name } : null,
  } as Article
}

export default async function FrontendArticlesPage() {
  const payload = await getPayload({ config })

  const [{ docs: articles }, { docs: categories }] = await Promise.all([
    payload.find({
      collection: 'articles',
      where: { _status: { equals: 'published' } },
      locale: 'fr',
      sort: '-publishedDate',
      limit: 1000,
      depth: 1,
      select: { title: true, slug: true, excerpt: true, featuredImage: true, category: true, publishedDate: true },
    }),
    payload.find({
      collection: 'categories',
      locale: 'fr',
      sort: 'order',
      limit: 100,
      depth: 0,
      select: { name: true, slug: true },
    }),
  ])

  return (
    <div className="bg-dark-bg min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        <div className="mb-16 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-light text-text-primary neo-gothic-title mb-6 text-center drop-shadow-[0_0_25px_rgba(220,38,38,0.25)] oozing-divider has-motif">
            <TwoToneTitle text="Tous les articles" />
            <TitleDivider motif="film" />
          </h1>
        </div>

        <p className="max-w-2xl mx-auto text-center font-serif italic text-lg text-text-secondary -mt-6 mb-12">
          {`${articles.length} chroniques à explorer, par catégorie ou par titre.`}
        </p>

        <ArticlesBrowser
          articles={articles.map(toCard)}
          categories={categories.map((c) => ({ id: c.id, name: c.name ?? '', slug: c.slug ?? '' }))}
        />
      </div>
    </div>
  )
}
