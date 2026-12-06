import Image from 'next/image'
import Link from 'next/link'
import type { Category, Media } from '@/payload-types'
import PosterFrame from '@/components/PosterFrame'
import { HEADER_EXCERPT_MAX, truncateText } from '@/lib/text'

interface PostHeaderProps {
  title: string
  excerpt?: string | null
  publishedDate?: string | null
  authorName?: string | null
  readingTime?: number
  category?: Category | null
  image?: Media | null
}

/**
 * Header of an article or dossier page.
 * - Portrait poster (most covers): shown beside the title, like a film sheet.
 * - Landscape poster: shown full width under the title, at its own ratio (no bars).
 */
export default function PostHeader({ title, excerpt, publishedDate, authorName, readingTime, category, image }: PostHeaderProps) {
  const hasImage = Boolean(image?.url)
  const isPortrait = hasImage && (image?.width ?? 2) / (image?.height ?? 3) < 0.9

  const text = (
    <div>
      {category && (
        <Link
          href={`/category/${category.slug}`}
          className="inline-block px-4 py-2 bg-accent-red/20 backdrop-blur-sm text-accent-red-light border border-accent-red/30 rounded-full mb-6 hover:bg-accent-red/30 transition-all duration-300 text-sm uppercase tracking-[0.15em] font-display"
        >
          {category.name}
        </Link>
      )}
      <h1 className="text-5xl md:text-6xl lg:text-7xl font-light mb-6 text-text-primary neo-gothic-title leading-tight">
        {title}
      </h1>
      {excerpt && (
        <p className="text-xl md:text-2xl text-text-secondary mb-8 font-serif italic leading-relaxed">{truncateText(excerpt, HEADER_EXCERPT_MAX)}</p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-text-muted text-sm uppercase tracking-wider font-light">
        {publishedDate && (
          <time dateTime={publishedDate}>
            {new Date(publishedDate).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
          </time>
        )}
        {authorName && <span>par {authorName}</span>}
        {readingTime ? <span>{readingTime} min de lecture</span> : null}
      </div>
    </div>
  )

  if (isPortrait && image?.url) {
    return (
      <header className="relative pt-32 pb-8">
        <div className="container mx-auto px-4 relative z-10 max-w-6xl grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-10 lg:gap-16 items-center">
          <PosterFrame
            src={image.url}
            alt={image.alt || title}
            priority
            sizes="(min-width: 768px) 40vw, 100vw"
            className="aspect-[2/3] w-full max-w-sm mx-auto md:max-w-none rounded-2xl border border-accent-red/20 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] md:order-none order-2"
          />
          {text}
        </div>
      </header>
    )
  }

  return (
    <header className="relative pt-32 pb-8">
      <div className="container mx-auto px-4 relative z-10 max-w-4xl">{text}</div>
      {image?.url && (
        <div className="container mx-auto px-4 relative z-10 max-w-5xl mt-12">
          <Image
            src={image.url}
            alt={image.alt || title}
            width={image.width || 1600}
            height={image.height || 1000}
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="w-full h-auto max-h-[80vh] object-contain rounded-2xl border border-accent-red/20 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)]"
          />
        </div>
      )}
    </header>
  )
}
