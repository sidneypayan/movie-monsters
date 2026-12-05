import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import PosterFrame from '@/components/PosterFrame'

interface PostNavProps {
  collection: 'articles' | 'dossiers'
  currentId: number
  publishedDate?: string | null
}

type NavDoc = { title?: string | null; slug?: string | null; featuredImage?: unknown }

/** "Previous / next" links between published posts, by publication date. */
export default async function PostNav({ collection, currentId, publishedDate }: PostNavProps) {
  if (!publishedDate) return null
  const payload = await getPayload({ config })

  const neighbour = async (direction: 'older' | 'newer') => {
    const { docs } = await payload.find({
      collection,
      where: {
        _status: { equals: 'published' },
        id: { not_equals: currentId },
        publishedDate: direction === 'older' ? { less_than: publishedDate } : { greater_than: publishedDate },
      },
      sort: direction === 'older' ? '-publishedDate' : 'publishedDate',
      limit: 1,
      depth: 1,
      locale: 'fr',
      select: { title: true, slug: true, featuredImage: true },
    })
    return docs[0] as NavDoc | undefined
  }

  const [older, newer] = await Promise.all([neighbour('older'), neighbour('newer')])
  if (!older && !newer) return null

  const item = (doc: NavDoc, label: string, align: 'left' | 'right') => {
    const image = doc.featuredImage as { url?: string | null; alt?: string | null } | null | undefined
    return (
      <Link
        href={`/${collection}/${doc.slug}`}
        className={`group flex items-center gap-4 p-4 rounded-xl border border-dark-border bg-dark-elevated/60 hover:border-accent-red/60 hover:bg-dark-elevated transition-all duration-300 ${
          align === 'right' ? 'flex-row-reverse text-right' : ''
        }`}
      >
        {image?.url && (
          <PosterFrame
            src={image.url}
            alt=""
            className="aspect-[2/3] w-16 flex-shrink-0 rounded-md"
            sizes="64px"
          />
        )}
        <div className="min-w-0">
          <span className="block font-display text-xs uppercase tracking-[0.2em] text-accent-red-light mb-1">
            {align === 'left' ? '← ' : ''}
            {label}
            {align === 'right' ? ' →' : ''}
          </span>
          <span className="block font-display text-lg uppercase tracking-wide text-text-primary group-hover:text-white line-clamp-2">
            {doc.title}
          </span>
        </div>
      </Link>
    )
  }

  return (
    <nav aria-label="Navigation entre les publications" className="grid sm:grid-cols-2 gap-4 mt-12">
      <div>{older && item(older, 'Précédent', 'left')}</div>
      <div>{newer && item(newer, 'Suivant', 'right')}</div>
    </nav>
  )
}
