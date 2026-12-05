import { getPayload } from 'payload'
import config from '@/payload.config'
import ArticleCard from '@/components/ArticleCard'
// import NewsletterSignup from '@/components/NewsletterSignup'
import VisitorCounter from '@/components/VisitorCounter'
import type { Article } from '@/payload-types'
import PosterFrame from '@/components/PosterFrame'

export default async function HomePage() {
  const payload = await getPayload({ config })

  // Get all published articles sorted by date
  const { docs: allArticles } = await payload.find({
    collection: 'articles',
    where: {
      _status: { equals: 'published' },
    },
    locale: 'fr',
    limit: 12,
    sort: '-publishedDate',
  })

  const { docs: categories } = await payload.find({
    collection: 'categories',
    locale: 'fr',
    limit: 6,
    sort: 'order',
  })

  const categoryCounts = new Map(
    await Promise.all(
      categories.map(async (c) => {
        const { totalDocs } = await payload.count({
          collection: 'articles',
          where: { _status: { equals: 'published' }, category: { equals: c.id } },
        })
        return [c.id, totalDocs] as const
      }),
    ),
  )

  // Get published dossiers
  const { docs: allDossiers } = await payload.find({
    collection: 'dossiers',
    where: {
      _status: { equals: 'published' },
    },
    locale: 'fr',
    limit: 6,
    sort: '-publishedDate',
  })

  // Hero shows the latest published article (most recent)
  const latestArticle = allArticles[0]
  // Recent articles (the featured one is already in the hero)
  const recentArticles = allArticles.slice(1, 7)
  const latestArticleImage = latestArticle && typeof latestArticle.featuredImage === 'object' && latestArticle.featuredImage !== null
    ? latestArticle.featuredImage
    : null

  return (
    <div className="bg-dark-bg min-h-screen">
      {/* Hero - Organic flowing design */}
      <section className="relative z-10 bg-dark-bg min-h-[65vh] flex items-center justify-center pt-20 pb-10 overflow-hidden">
        {/* Intensified gradient blobs */}
        <div className="absolute top-0 -left-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-gothic-purple/50 via-accent-purple/30 to-transparent blur-3xl" />
        <div className="absolute bottom-0 -right-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-tl from-accent-red/40 via-gothic-crimson/20 to-transparent blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-accent-red/20 blur-2xl" />

        {/* Additional atmospheric layers */}
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-bl from-accent-purple/20 to-transparent blur-3xl" />

        {/* Background video with cinema screen effect */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Video container */}
          <video
            aria-hidden
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-30 scale-125"
            style={{
              objectPosition: '50% 35%',
              filter: 'contrast(1.3) brightness(1.2)'
            }}
          >
            {/* 10 MB: only on tablets and desktops; on phones no source matches, nothing is downloaded */}
            <source src="/videos/hero-bg.mp4" type="video/mp4" media="(min-width: 768px)" />
          </video>

          {/* Vignette effect for cinema screen */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40 z-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/20 z-10" />

          {/* Film grain overlay (subtle) */}
          <div className="absolute inset-0 opacity-[0.03] z-10 mix-blend-overlay bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxwYXRoIGQ9Ik0wIDBoMzAwdjMwMEgweiIgZmlsdGVyPSJ1cmwoI2EpIiBvcGFjaXR5PSIuNSIvPjwvc3ZnPg==')]" />
        </div>

        {/* Gothic ornamental top border */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-red/50 to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 border border-accent-red/20 rotate-45 blur-sm" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-light mb-6 text-text-primary neo-gothic-title leading-tight drop-shadow-[0_0_30px_rgba(220,38,38,0.3)]">
              {'Movie Monsters'.split(' ').map((word, i) => {
                const lowerWord = word.toLowerCase()
                const isMonster = lowerWord.includes('monster')
                const isMovie = lowerWord.includes('movie') || lowerWord.includes('film')

                return (
                  <span
                    key={i}
                    className={`inline-block transition-colors duration-500 ${
                      isMonster
                        ? 'text-accent-red'
                        : isMovie
                        ? ''
                        : 'hover:text-accent-red'
                    }`}
                  >
                    {word}{i === 0 ? <br/> : ' '}
                  </span>
                )
              })}
            </h1>

            <p className="text-lg md:text-xl text-text-secondary font-light max-w-2xl mx-auto mb-4 drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">
              {"\u00C0 la d\u00E9couverte de l\u2019\u00E2ge d\u2019or du cin\u00E9ma d\u2019horreur et fantastique"}
            </p>

            <div className="flex justify-center mb-8">
              <VisitorCounter />
            </div>

          </div>

          {latestArticle && latestArticleImage?.url && (
            <a
              href={`/articles/${latestArticle.slug}`}
              className="group relative block max-w-5xl mx-auto overflow-hidden rounded-3xl border border-accent-red/25 bg-black/40 backdrop-blur-sm transition-all duration-500 hover:border-accent-red/60 hover:shadow-[0_0_60px_rgba(220,38,38,0.25)]"
            >
              {/* Blurred poster as the banner background */}
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative, served unoptimized from R2 */}
              <img
                src={latestArticleImage.url}
                alt=""
                aria-hidden
                className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-40 saturate-150"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/80" aria-hidden />

              <div className="relative grid grid-cols-[7rem_1fr] sm:grid-cols-[11rem_1fr] md:grid-cols-[14rem_1fr] gap-5 md:gap-10 items-center p-5 md:p-8 text-left">
                <PosterFrame
                  src={latestArticleImage.url}
                  alt={latestArticleImage.alt || latestArticle.title || ''}
                  className="aspect-[2/3] rounded-xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)]"
                  imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                  priority
                  sizes="(min-width: 768px) 224px, 176px"
                />
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-accent-red/20 text-accent-red-light border border-accent-red/30 text-xs uppercase tracking-[0.2em] font-display mb-3 md:mb-4">
                    {'À la une'}
                  </span>
                  <h2 className="neo-gothic-title text-2xl sm:text-3xl md:text-5xl text-text-primary group-hover:text-white transition-colors leading-tight mb-3">
                    {latestArticle.title}
                  </h2>
                  {latestArticle.excerpt && (
                    <p className="hidden sm:block font-serif italic text-base md:text-lg text-text-secondary line-clamp-2 md:line-clamp-3 mb-4">
                      {latestArticle.excerpt}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs md:text-sm uppercase tracking-wider text-text-muted mb-4 md:mb-6">
                    {typeof latestArticle.category === 'object' && latestArticle.category?.name && (
                      <span className="text-accent-red-light font-display tracking-[0.15em]">{latestArticle.category.name}</span>
                    )}
                    {latestArticle.publishedDate && (
                      <time dateTime={latestArticle.publishedDate}>
                        {new Date(latestArticle.publishedDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </time>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-2 font-display uppercase tracking-[0.2em] text-sm text-text-primary border-b border-accent-red/60 pb-1 group-hover:text-accent-red-light group-hover:gap-3 transition-all">
                    {"Lire l’article"} <span aria-hidden>→</span>
                  </span>
                </div>
              </div>
            </a>
          )}
        </div>
      </section>

      {/* Categories: swipeable row on mobile, 3 x 2 grid from tablets up */}
      {categories.length > 0 && (
        <section className="py-20 relative z-10">
          <div className="container mx-auto px-4 mb-12">
            <h2 className="text-4xl md:text-5xl font-light text-text-primary neo-gothic-title text-center drop-shadow-[0_0_20px_rgba(220,38,38,0.2)] oozing-divider">
              {"Catégories"}
            </h2>
          </div>

          <div className="relative max-w-6xl mx-auto">
            <ul className="flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-px-4 px-4 pb-4 scrollbar-hide">
              {categories.map((category) => {
                const featuredImage = typeof category.featuredImage === 'object' && category.featuredImage !== null
                  ? category.featuredImage
                  : null

                return (
                  <li key={category.id} className="snap-start flex-shrink-0 w-[75vw] max-w-xs md:w-auto md:max-w-none">
                    <a
                      href={`/category/${category.slug}`}
                      className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-accent-red/20 hover:border-accent-red/60 bg-gradient-to-br from-gothic-purple to-gothic-crimson shadow-[0_0_30px_rgba(220,38,38,0.08)] hover:shadow-[0_0_45px_rgba(220,38,38,0.3)] transition-all duration-500"
                    >
                      {featuredImage?.url && (
                        // eslint-disable-next-line @next/next/no-img-element -- served unoptimized from R2
                        <img
                          src={featuredImage.url}
                          loading="lazy"
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" aria-hidden />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <h3 className="text-2xl uppercase tracking-wider text-white leading-tight">{category.name}</h3>
                        <CategoryCount count={categoryCounts.get(category.id) ?? 0} />
                      </div>
                      <span className="absolute top-4 right-4 font-display text-accent-red-light opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500" aria-hidden>
                        →
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
            {/* Hint that the row scrolls (mobile only) */}
            <div className="md:hidden pointer-events-none absolute top-0 right-0 bottom-4 w-12 bg-gradient-to-l from-dark-bg to-transparent" aria-hidden />
          </div>
        </section>
      )}

      {/* Dossiers - Staggered flowing layout */}
      {allDossiers.length > 0 && (
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4 relative z-10">
          <div className="mb-16 max-w-4xl mx-auto">
            <h2 className="text-5xl md:text-6xl font-light text-text-primary neo-gothic-title mb-6 text-center drop-shadow-[0_0_25px_rgba(220,38,38,0.25)] oozing-divider">
              DOSSIERS
            </h2>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            {allDossiers.map((dossier, index) => {
              const featuredImage = typeof dossier.featuredImage === 'object' && dossier.featuredImage !== null
                ? dossier.featuredImage
                : null

              const isEven = index % 2 === 0

              return (
                <a
                  key={dossier.id}
                  href={`/dossiers/${dossier.slug}`}
                  className={`group flex flex-col ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} gap-6 items-center hover:scale-[1.02] transition-all duration-500 p-4 rounded-2xl border border-transparent hover:border-accent-red/30 hover:shadow-[0_0_40px_rgba(220,38,38,0.15)]`}
                  style={{
                    marginLeft: isEven ? '0' : 'auto',
                    marginRight: isEven ? 'auto' : '0',
                    maxWidth: index % 3 === 0 ? '100%' : '85%',
                  }}
                >
                  {featuredImage?.url && (
                    <PosterFrame
                      src={featuredImage.url}
                      alt={featuredImage.alt || dossier.title || ''}
                      className="w-full md:w-2/5 h-80 rounded-2xl flex-shrink-0"
                      imageClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                      sizes="(min-width: 768px) 400px, 100vw"
                    />
                  )}
                  <div className="w-full md:w-3/5 space-y-3 p-4">
                    <h3 className="text-xl md:text-2xl font-light text-text-primary group-hover:text-white transition-colors uppercase tracking-wide">
                      {dossier.title}
                    </h3>
                    {dossier.excerpt && (
                      <p className="text-sm text-text-secondary font-light leading-relaxed line-clamp-2">
                        {dossier.excerpt}
                      </p>
                    )}
                    {dossier.publishedDate && (
                      <time className="block text-xs text-text-muted uppercase tracking-wider">
                        {new Date(dossier.publishedDate).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </time>
                    )}
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>
      )}

      {/* Recent - Flowing grid */}
      {recentArticles.length > 0 && (
        <section className="py-20 relative z-10">
          <div className="container mx-auto px-4 relative z-10">
            <div className="mb-16 max-w-4xl mx-auto">
              <h2 className="text-5xl md:text-6xl font-light text-text-primary neo-gothic-title text-center drop-shadow-[0_0_25px_rgba(220,38,38,0.25)] oozing-divider">
                {'Articles R\u00E9cents'.split(' ').map((word, i, arr) => {
                  const isLastWord = i === arr.length - 1
                  return (
                    <span key={i} className={isLastWord ? 'text-accent-red' : ''}>
                      {word}{i < arr.length - 1 ? ' ' : ''}
                    </span>
                  )
                })}
              </h2>
            </div>

            <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recentArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article as Article}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter - Organic centered */}
      {/* <section className="py-32 relative">
        <div className="container mx-auto px-4 max-w-3xl text-center relative z-10">
          <h2 className="text-6xl md:text-7xl font-light text-text-primary neo-gothic-title mb-8 drop-shadow-[0_0_30px_rgba(220,38,38,0.3)] oozing-divider">
            Abonnez-vous à notre newsletter
          </h2>

          <p className="text-xl text-text-secondary font-light mb-12 leading-relaxed drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">
            Recevez les derniers articles dans votre boîte mail
          </p>
          <NewsletterSignup />
        </div>
      </section> */}
    </div>
  )
}

function CategoryCount({ count }: { count: number }) {
  return (
    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-text-secondary group-hover:text-accent-red-light transition-colors">
      {count === 0 ? 'Bientôt' : `${count} ${count > 1 ? 'articles' : 'article'}`}
    </p>
  )
}
