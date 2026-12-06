import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import ArticleCard from '@/components/ArticleCard'
import type { Article } from '@/payload-types'
import { articleCount, categoryDescription } from '@/lib/text'
import TitleDivider from '@/components/TitleDivider'
import TwoToneTitle from '@/components/TwoToneTitle'

interface CategoryPageProps {
  slug: string
}

const chipClass = (active: boolean) =>
  `px-4 py-2 rounded-full border font-display text-xs uppercase tracking-[0.15em] transition-colors ${
    active
      ? 'bg-accent-red/20 border-accent-red text-text-primary'
      : 'border-dark-border text-text-secondary hover:border-accent-red/60 hover:text-text-primary'
  }`

export default async function CategoryPage({ slug }: CategoryPageProps) {
  const payload = await getPayload({ config })

  const { docs: categories } = await payload.find({
    collection: 'categories',
    locale: 'fr',
    sort: 'order',
    limit: 100,
    depth: 1,
  })

  const category = categories.find((c) => c.slug === slug)
  if (!category) {
    notFound()
  }

  const { docs: articles } = await payload.find({
    collection: 'articles',
    where: {
      category: { equals: category.id },
      _status: { equals: 'published' },
    },
    locale: 'fr',
    sort: '-publishedDate',
    limit: 200,
  })

  const featuredImage =
    typeof category.featuredImage === 'object' && category.featuredImage !== null ? category.featuredImage : null
  const description = categoryDescription(category.description)

  return (
    <div className="bg-dark-bg min-h-screen pb-20">
      {/* Header: same layout as the other list pages, with the category image as a faint backdrop */}
      <section className="relative pt-32 pb-12">
        {featuredImage?.url && (
          <>
            <div className="absolute inset-0 z-0">
              <Image
                src={featuredImage.url}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover opacity-20 grayscale"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-dark-bg/60 via-dark-bg/80 to-dark-bg z-0" />
          </>
        )}
        <div className="container mx-auto px-4 relative z-10 max-w-4xl text-center">
          <h1 className="text-5xl md:text-6xl font-light text-text-primary neo-gothic-title mb-6 drop-shadow-[0_0_25px_rgba(220,38,38,0.25)] oozing-divider has-motif">
            <TwoToneTitle text={category.name ?? ''} />
            <TitleDivider motif="claw" />
          </h1>
          {description && (
            <p className="max-w-2xl mx-auto font-serif italic text-lg text-text-secondary mt-4 mb-4">{description}</p>
          )}
          <p className="text-text-muted text-sm uppercase tracking-wider mt-4">
            {articles.length > 0 ? articleCount(articles.length) : 'Bientôt'}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 relative z-10">
        {/* Switch to another category, or see everything */}
        <nav aria-label="Autres catégories" className="max-w-6xl mx-auto mb-12 flex flex-wrap justify-center gap-2">
          <Link href="/articles" className={chipClass(false)}>
            {'Toutes'}
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              aria-current={c.id === category.id ? 'page' : undefined}
              className={chipClass(c.id === category.id)}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        {articles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article as Article} />
            ))}
          </div>
        ) : (
          <div className="max-w-xl mx-auto text-center rounded-3xl border border-accent-red/20 bg-dark-elevated/60 backdrop-blur-sm px-8 py-14">
            <p className="neo-gothic-title text-3xl text-text-primary mb-4"><TwoToneTitle text="Rien ne rôde ici… pour l’instant" /></p>
            <p className="font-serif text-text-secondary mb-8">
              {'Les premiers articles de cette catégorie arrivent bientôt.'}
            </p>
            <Link
              href="/articles"
              className="inline-flex items-center gap-2 font-display uppercase tracking-[0.2em] text-sm text-text-primary border-b border-accent-red/60 pb-1 hover:text-accent-red-light transition-colors"
            >
              {'Voir tous les articles'} <span aria-hidden>{'→'}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
