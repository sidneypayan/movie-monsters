import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

const NAV = [
  { href: '/', label: 'Accueil' },
  { href: '/dossiers', label: 'Dossiers' },
  { href: '/books', label: 'Livres' },
  { href: '/about', label: 'À propos' },
]

const headingClass = 'font-display text-sm uppercase tracking-[0.2em] mb-5 text-text-primary'
const linkClass = 'text-text-secondary hover:text-accent-red-light transition-colors text-sm'

export default async function Footer() {
  const payload = await getPayload({ config })
  const { docs: categories } = await payload.find({
    collection: 'categories',
    locale: 'fr',
    limit: 20,
    sort: 'order',
    depth: 0,
    select: { name: true, slug: true },
  })

  return (
    <footer className="relative z-10 bg-dark-bg/95 border-t border-accent-red/20 pt-16 pb-10">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-accent-red/70 to-transparent" aria-hidden />
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] gap-12 mb-12">
          <div>
            <Link href="/" className="neo-gothic-title text-3xl text-text-primary flicker-on-hover inline-block mb-4">
              Movie <span className="text-accent-red">Monsters</span>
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
                  </li>
                ))}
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
