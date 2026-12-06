'use client'

import { useEffect, useState } from 'react'
import { articleCount } from '@/lib/text'

interface CategoryTileProps {
  name: string
  slug: string
  imageUrl?: string | null
  count: number
}

const tileClass =
  'group relative block w-full text-left aspect-[16/10] overflow-hidden rounded-2xl border border-accent-red/20 hover:border-accent-red/60 bg-gradient-to-br from-gothic-purple to-gothic-crimson shadow-[0_0_30px_rgba(220,38,38,0.08)] hover:shadow-[0_0_45px_rgba(220,38,38,0.3)] transition-all duration-500'

/**
 * Homepage category tile. A category with articles links to its page; an empty
 * one is a button that shows a "coming soon" message over the tile instead of
 * opening an empty page.
 */
export default function CategoryTile({ name, slug, imageUrl, count }: CategoryTileProps) {
  const [message, setMessage] = useState(false)
  const empty = count === 0

  // The message fades away on its own
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(false), 4000)
    return () => clearTimeout(timer)
  }, [message])

  const body = (
    <>
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- served unoptimized from R2
        <img
          src={imageUrl}
          loading="lazy"
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
            empty ? 'opacity-40 grayscale-[60%] group-hover:opacity-55' : 'opacity-70 group-hover:opacity-90'
          }`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-5">
        <h3 className="text-2xl uppercase tracking-wider text-white leading-tight">{name}</h3>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-text-secondary group-hover:text-accent-red-light transition-colors">
          {empty ? 'Bientôt' : articleCount(count)}
        </p>
      </div>
      {!empty && (
        <span className="absolute top-4 right-4 font-display text-accent-red-light opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500" aria-hidden>
          →
        </span>
      )}
      {empty && (
        <span
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${
            message ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          aria-hidden={!message}
        >
          <span className="neo-gothic-title text-2xl text-text-primary">
            {'Rien ne rôde ici… '}
            <span className="text-accent-red">{'pour l’instant'}</span>
          </span>
          <span className="font-serif italic text-sm text-text-secondary">
            {'Les premiers articles de cette catégorie sont en préparation. Revenez bientôt !'}
          </span>
        </span>
      )}
    </>
  )

  if (!empty) {
    return (
      <a href={`/category/${slug}`} className={tileClass}>
        {body}
      </a>
    )
  }

  return (
    <>
      <button
        type="button"
        className={tileClass}
        onClick={() => setMessage((m) => !m)}
        aria-label={`${name} : bientôt, aucun article pour l’instant`}
      >
        {body}
      </button>
      {/* Read out the message for screen reader users */}
      <span className="sr-only" aria-live="polite">
        {message ? `${name} : les premiers articles sont en préparation, revenez bientôt.` : ''}
      </span>
    </>
  )
}
