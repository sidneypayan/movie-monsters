import Link from 'next/link'
import type { Metadata } from 'next'
import TwoToneTitle from '@/components/TwoToneTitle'

export const metadata: Metadata = {
  title: 'Page introuvable',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className="bg-dark-bg min-h-screen pt-32 pb-20 flex items-center">
      <div className="container mx-auto px-4 text-center max-w-2xl">
        <p className="text-8xl md:text-9xl font-light text-accent-red neo-gothic-title mb-6 drop-shadow-[0_0_30px_rgba(220,38,38,0.4)]">
          404
        </p>
        <h1 className="text-3xl md:text-4xl font-light text-text-primary neo-gothic-title mb-6">
          <TwoToneTitle text="Cette page s’est évanouie dans la brume…" />
        </h1>
        <p className="text-lg text-text-secondary font-light mb-10">
          Le monstre que vous cherchez n&apos;habite plus ici, ou n&apos;a jamais existé.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="px-8 py-3 rounded border border-accent-red/40 text-text-primary uppercase tracking-wider hover:bg-accent-red/20 hover:border-accent-red transition-colors"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/dossiers"
            className="px-8 py-3 rounded border border-dark-border text-text-secondary uppercase tracking-wider hover:text-text-primary hover:border-accent-red/40 transition-colors"
          >
            Voir les dossiers
          </Link>
        </div>
      </div>
    </div>
  )
}
