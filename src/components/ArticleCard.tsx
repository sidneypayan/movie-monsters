import Link from 'next/link'
import type { Article, Dossier } from '@/payload-types'
import PosterFrame from '@/components/PosterFrame'

interface ArticleCardProps {
  article: Article | Dossier
  routePrefix?: string
}

/** Poster-style card: 2:3 frame like a cinema one-sheet, title block underneath. */
export default function ArticleCard({ article, routePrefix = 'articles' }: ArticleCardProps) {
  const featuredImage = typeof article.featuredImage === 'object' && article.featuredImage !== null
    ? article.featuredImage
    : null

  const category = typeof article.category === 'object' && article.category !== null
    ? article.category
    : null

  return (
    <Link
      href={`/${routePrefix}/${article.slug}`}
      className="reveal group flex flex-col h-full bg-dark-elevated border border-dark-border rounded-xl overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-accent-red/60 hover:shadow-[0_18px_45px_-12px_rgba(220,38,38,0.45)]"
    >
      {featuredImage?.url && (
        <PosterFrame
          src={featuredImage.url}
          alt={featuredImage.alt || article.title || ''}
          className="aspect-[2/3]"
          imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
        />
      )}

      <div className="flex flex-col flex-1 p-6 border-t border-accent-red/20">
        {category && (
          <span className="inline-block text-xs uppercase tracking-[0.15em] text-accent-red-light mb-3 font-display">
            {category.name}
          </span>
        )}

        <h3 className="text-xl font-light mb-3 text-text-primary group-hover:text-white transition-colors uppercase tracking-wide">
          {article.title}
        </h3>

        {article.excerpt && (
          <p className="text-sm text-text-secondary mb-4 line-clamp-2 font-light">
            {article.excerpt}
          </p>
        )}

        {article.publishedDate && (
          <time className="mt-auto text-xs text-text-muted uppercase tracking-wider font-light">
            {new Date(article.publishedDate).toLocaleDateString('fr-FR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </time>
        )}
      </div>
    </Link>
  )
}
