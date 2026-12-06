import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Book } from '@/payload-types'
import PosterFrame from '@/components/PosterFrame'
import TitleDivider from '@/components/TitleDivider'
import TwoToneTitle from '@/components/TwoToneTitle'

const PLATFORM_LABELS: Record<string, string> = {
  amazon: 'Acheter sur Amazon',
  fnac: 'Acheter sur Fnac',
  cultura: 'Acheter sur Cultura',
}

export const linkLabel = (link: NonNullable<Book['purchaseLinks']>[number]) =>
  link.platform === 'other' ? link.customLabel || 'Acheter' : PLATFORM_LABELS[link.platform] || link.platform

const year = (book: Book) => (book.publicationDate ? new Date(book.publicationDate).getFullYear() : null)

const cover = (book: Book) =>
  typeof book.coverImage === 'object' && book.coverImage !== null ? book.coverImage : null

/** "Épuisé" alone is shown as a badge rather than as a description */
const isOutOfPrintNote = (text?: string | null) => !text || /^\s*épuisé\s*$/i.test(text)

export default async function BooksPage() {
  const payload = await getPayload({ config })

  // Most recent first; books that can be bought are featured above the others
  const { docs } = await payload.find({
    collection: 'books',
    locale: 'fr',
    sort: '-publicationDate',
    limit: 100,
  })
  const available = docs.filter((b) => (b.purchaseLinks?.length ?? 0) > 0)
  const others = docs.filter((b) => (b.purchaseLinks?.length ?? 0) === 0)

  return (
    <div className="bg-dark-bg min-h-screen pt-32 pb-20">
      {/* Organic gradient blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-gothic-purple/20 to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-tl from-gothic-crimson/15 to-transparent blur-3xl" />
      </div>

      <section className="relative mb-16">
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-6xl md:text-7xl font-light text-text-primary neo-gothic-title text-center drop-shadow-[0_0_30px_rgba(220,38,38,0.3)] oozing-divider has-motif">
            <TwoToneTitle text="Les livres" />
            <TitleDivider motif="web" />
          </h1>
        </div>
      </section>

      {/* Featured: books that can be bought */}
      {available.length > 0 && (
        <section className="container mx-auto px-4 relative z-10 mb-20">
          <div className="max-w-5xl mx-auto space-y-10">
            {available.map((book) => {
              const image = cover(book)
              return (
                <article
                  key={book.id}
                  className="relative overflow-hidden rounded-3xl border border-accent-red/30 bg-dark-elevated/70 backdrop-blur-sm shadow-[0_30px_80px_-30px_rgba(220,38,38,0.4)]"
                >
                  {image?.url && (
                    // eslint-disable-next-line @next/next/no-img-element -- decorative backdrop, served unoptimized from R2
                    <img src={image.url} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-25" />
                  )}
                  <div className="relative grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8 md:gap-12 p-6 md:p-10 items-center">
                    {image?.url && (
                      <PosterFrame
                        src={image.url}
                        alt={image.alt || book.title || ''}
                        priority
                        sizes="(min-width: 768px) 380px, 90vw"
                        className="aspect-[2/3] w-full max-w-xs mx-auto rounded-xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)]"
                      />
                    )}
                    <div>
                      <span className="inline-block px-3 py-1 rounded-full bg-accent-red/20 text-accent-red-light border border-accent-red/30 text-xs uppercase tracking-[0.2em] font-display mb-4">
                        {'Disponible'}
                        {year(book) ? ` · ${year(book)}` : ''}
                      </span>
                      <h2 className="neo-gothic-title text-4xl md:text-5xl text-text-primary leading-tight mb-6">{book.title}</h2>
                      {!isOutOfPrintNote(book.description) && (
                        <p className="font-serif text-lg leading-relaxed text-[#E6DED6] whitespace-pre-line mb-8">
                          {book.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3">
                        {book.purchaseLinks?.map((link, index) => (
                          <a
                            key={link.id ?? index}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent-red text-white font-display uppercase tracking-[0.15em] text-sm shadow-[0_10px_30px_-10px_rgba(220,38,38,0.8)] hover:bg-accent-red-dark hover:shadow-[0_10px_40px_-8px_rgba(220,38,38,0.9)] transition-all duration-300"
                          >
                            {linkLabel(link)} <span aria-hidden>{'↗'}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* Earlier books */}
      {others.length > 0 && (
        <section className="container mx-auto px-4 relative z-10">
          {available.length > 0 && (
            <h2 className="font-display text-xl uppercase tracking-[0.25em] text-text-secondary text-center mb-10">
              {'Ouvrages précédents'}
            </h2>
          )}
          <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {others.map((book) => {
              const image = cover(book)
              return (
                <article
                  key={book.id}
                  className="reveal group flex flex-col bg-dark-elevated border border-dark-border rounded-xl overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-accent-red/60 hover:shadow-[0_18px_45px_-12px_rgba(220,38,38,0.45)]"
                >
                  {image?.url && (
                    <PosterFrame
                      src={image.url}
                      alt={image.alt || book.title || ''}
                      className="aspect-[2/3]"
                      imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    />
                  )}
                  <div className="flex flex-col flex-1 p-5 border-t border-accent-red/20">
                    <div className="flex items-center gap-3 mb-3 text-xs uppercase tracking-[0.15em]">
                      {year(book) && <span className="text-text-muted">{year(book)}</span>}
                      {isOutOfPrintNote(book.description) && (
                        <span className="px-2 py-0.5 rounded border border-dark-border text-text-secondary font-display">
                          {'Épuisé'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg text-text-primary uppercase tracking-wide group-hover:text-white transition-colors">
                      {book.title}
                    </h3>
                    {!isOutOfPrintNote(book.description) && (
                      <p className="mt-3 text-sm text-text-secondary line-clamp-3">{book.description}</p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {docs.length === 0 && (
        <div className="text-center py-20 relative z-10">
          <p className="text-text-secondary text-lg">Aucun livre disponible</p>
        </div>
      )}
    </div>
  )
}
