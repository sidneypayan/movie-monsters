import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import Link from 'next/link'
import ArticleCard from '@/components/ArticleCard'
import type { Dossier } from '@/payload-types'
import TitleDivider from '@/components/TitleDivider'
import TwoToneTitle from '@/components/TwoToneTitle'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

export const metadata: Metadata = {
  title: "Dossiers",
  description: "Dossiers thématiques et analyses approfondies sur le cinéma d'horreur et fantastique.",
  alternates: { canonical: '/dossiers' },
  openGraph: { url: '/dossiers', title: "Dossiers", description: "Dossiers thématiques et analyses approfondies sur le cinéma d'horreur et fantastique." },
}

export default async function FrontendDossiersPage() {
  const payload = await getPayload({ config })

  const { docs: dossiers } = await payload.find({
    collection: 'dossiers',
    where: {
      _status: { equals: 'published' },
    },
    locale: 'fr',
    limit: 50,
    sort: '-publishedDate',
  })

  return (
    <div className="bg-dark-bg min-h-screen pt-32 pb-20">
      <div className="container mx-auto px-4">
        <div className="mb-16 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-light text-text-primary neo-gothic-title mb-6 text-center drop-shadow-[0_0_25px_rgba(220,38,38,0.25)] oozing-divider has-motif">
            <TwoToneTitle text="Les dossiers" />
            <TitleDivider motif="blood" />
          </h1>
        </div>

        <p className="max-w-2xl mx-auto text-center font-serif italic text-lg text-text-secondary -mt-6 mb-16">
          {'Des analyses au long cours : un thème, un studio ou un cinéaste explorés en profondeur.'}
        </p>

        {dossiers.length > 0 ? (
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {dossiers.map((dossier) => (
              <ArticleCard
                key={dossier.id}
                article={dossier as Dossier}
                routePrefix="dossiers"
              />
            ))}
          </div>
        ) : (
          <div className="max-w-xl mx-auto text-center rounded-3xl border border-accent-red/20 bg-dark-elevated/60 backdrop-blur-sm px-8 py-14">
            <p className="neo-gothic-title text-3xl text-text-primary mb-4"><TwoToneTitle text="La crypte est encore scellée" /></p>
            <p className="font-serif text-text-secondary mb-8">
              {'Les premiers dossiers arrivent bientôt. En attendant, les articles vous attendent.'}
            </p>
            <Link
              href="/articles"
              className="inline-flex items-center gap-2 font-display uppercase tracking-[0.2em] text-sm text-text-primary border-b border-accent-red/60 pb-1 hover:text-accent-red-light transition-colors"
            >
              {'Voir les articles'} <span aria-hidden>{'→'}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
