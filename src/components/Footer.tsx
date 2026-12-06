import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { linkLabel } from '@/components/BooksPage'
import { truncateText } from '@/lib/text'

const NAV = [
  { href: '/', label: 'Accueil' },
  { href: '/articles', label: 'Articles' },
  { href: '/dossiers', label: 'Dossiers' },
  { href: '/books', label: 'Livres' },
  { href: '/about', label: "L'auteur" },
]

const headingClass = 'font-display text-sm uppercase tracking-[0.2em] mb-5 text-text-primary'
const linkClass = 'text-text-secondary hover:text-accent-red-light transition-colors text-sm'

const formatDate = (date?: string | null) =>
  date ? new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null

export default async function Footer() {
  const payload = await getPayload({ config })

  const [{ docs: categories }, { docs: published }, { docs: latest }, { docs: books }] = await Promise.all([
    payload.find({
      collection: 'categories',
      locale: 'fr',
      limit: 20,
      sort: 'order',
      depth: 0,
      select: { name: true, slug: true },
    }),
    // Which categories have published articles (the others are marked "bientôt")
    payload.find({
      collection: 'articles',
      where: { _status: { equals: 'published' } },
      limit: 2000,
      depth: 0,
      select: { category: true },
    }),
    payload.find({
      collection: 'articles',
      where: { _status: { equals: 'published' } },
      locale: 'fr',
      sort: '-publishedDate',
      limit: 3,
      depth: 1,
      select: { title: true, slug: true, publishedDate: true, featuredImage: true },
    }),
    payload.find({
      collection: 'books',
      locale: 'fr',
      sort: '-publicationDate',
      limit: 20,
      depth: 1,
    }),
  ])

  const usedCategoryIds = new Set(
    published.map((a) => (typeof a.category === 'object' && a.category ? a.category.id : a.category)),
  )
  // The most recent book that can be bought
  const book = books.find((b) => (b.purchaseLinks?.length ?? 0) > 0)
  const bookCover = book && typeof book.coverImage === 'object' && book.coverImage ? book.coverImage : null
  const bookLink = book?.purchaseLinks?.[0]

  return (
    <footer className="relative z-10 bg-dark-bg/95 border-t border-accent-red/20 pt-16 pb-10">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-accent-red/70 to-transparent" aria-hidden />
      <div className="container mx-auto px-4 max-w-6xl">
        {/* The author's book, the one thing for sale on the site */}
        {book && bookLink && (
          <aside
            aria-label="Le livre de l’auteur"
            className="relative overflow-hidden mb-14 rounded-2xl border border-accent-red/30 bg-dark-elevated/60 shadow-[0_25px_60px_-30px_rgba(220,38,38,0.5)]"
          >
            {bookCover?.url && (
              // eslint-disable-next-line @next/next/no-img-element -- decorative backdrop, served unoptimized from R2
              <img src={bookCover.url} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-20" />
            )}
            <div className="relative flex flex-col sm:flex-row items-center gap-6 p-6 md:px-10">
              {bookCover?.url && (
                <Link href="/books" className="shrink-0" tabIndex={-1} aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small cover served unoptimized from R2 */}
                  <img
                    src={bookCover.url}
                    alt=""
                    loading="lazy"
                    className="w-24 aspect-[2/3] object-cover rounded-md shadow-[0_15px_35px_-10px_rgba(0,0,0,0.9)]"
                  />
                </Link>
              )}
              <div className="flex-1 text-center sm:text-left">
                <p className="font-display text-xs uppercase tracking-[0.25em] text-accent-red-light mb-2">{'Le livre de l’auteur'}</p>
                <p className="neo-gothic-title text-2xl md:text-3xl text-text-primary leading-tight mb-2">{book.title}</p>
                {book.description && (
                  <p className="font-serif italic text-text-secondary text-sm leading-relaxed max-w-xl">
                    {truncateText(book.description, 150)}
                  </p>
                )}
              </div>
              <a
                href={bookLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent-red text-white font-display uppercase tracking-[0.15em] text-sm shadow-[0_10px_30px_-10px_rgba(220,38,38,0.8)] hover:bg-accent-red-dark transition-colors"
              >
                {linkLabel(bookLink)} <span aria-hidden>{'↗'}</span>
              </a>
            </div>
          </aside>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.5fr] gap-12 mb-12">
          <div>
            <Link
              href="/"
              translate="no"
              aria-label="Movie Monsters, accueil"
              className="notranslate neo-gothic-title text-3xl group inline-block mb-4"
            >
              <span className="text-text-primary">MOVIE</span>
              <span className="text-accent-red drop-shadow-[0_0_12px_rgba(220,38,38,0.45)] transition-[filter] duration-500 group-hover:drop-shadow-[0_0_18px_rgba(220,38,38,0.9)]">MONSTERS</span>
            </Link>
            <p className="font-serif italic text-text-secondary leading-relaxed max-w-sm">
              {'À la découverte de l’âge d’or du cinéma d’horreur et fantastique : Universal, Hammer, séries B italiennes et monstres oubliés.'}
            </p>
          </div>

          <nav aria-label="Pied de page">
            <h3 className={headingClass}>Explorer</h3>
            <ul className="space-y-3">
              {NAV.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {categories.length > 0 && (
            <div>
              <h3 className={headingClass}>{'Catégories'}</h3>
              <ul className="space-y-3">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/category/${c.slug}`} className={linkClass}>{c.name}</Link>
                    {!usedCategoryIds.has(c.id) && (
                      <span className="ml-2 text-[10px] uppercase tracking-[0.2em] text-text-muted">{'bientôt'}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {latest.length > 0 && (
            <div>
              <h3 className={headingClass}>{'Derniers articles'}</h3>
              <ul className="space-y-4">
                {latest.map((a) => {
                  const image = typeof a.featuredImage === 'object' && a.featuredImage ? a.featuredImage : null
                  return (
                    <li key={a.id}>
                      <Link href={`/articles/${a.slug}`} className="group flex items-center gap-3">
                        {image?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- thumbnail served unoptimized from R2
                          <img
                            src={image.url}
                            alt=""
                            loading="lazy"
                            className="w-10 h-14 shrink-0 object-cover rounded border border-dark-border group-hover:border-accent-red/60 transition-colors"
                          />
                        ) : (
                          <span className="w-10 h-14 shrink-0 rounded border border-dark-border bg-dark-elevated" aria-hidden />
                        )}
                        <span className="min-w-0">
                          <span className="block text-sm text-text-secondary group-hover:text-accent-red-light transition-colors leading-snug line-clamp-2">
                            {a.title}
                          </span>
                          {a.publishedDate && (
                            <span className="block mt-1 text-[11px] text-text-muted">{formatDate(a.publishedDate)}</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="pt-8 border-t border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3 text-text-muted text-xs uppercase tracking-[0.15em]">
          <p>© {new Date().getFullYear()} Movie Monsters {'— Tous droits réservés'}</p>
          <p className="font-serif normal-case tracking-normal italic text-sm">
            {'« Les monstres ne meurent jamais vraiment. »'}
          </p>
        </div>
      </div>
    </footer>
  )
}
