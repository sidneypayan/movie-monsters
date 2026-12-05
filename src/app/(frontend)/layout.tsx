import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import VintagePostersBackground from '@/components/VintagePostersBackground'
import { Analytics } from '@vercel/analytics/react'
import { Creepster } from 'next/font/google'
import type { Metadata } from 'next'
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/seo'
import '@/app/globals.css'
import 'yet-another-react-lightbox/styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Cinéma d'horreur et fantastique`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'fr_FR',
    url: '/',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
  },
}

const creepster = Creepster({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-creepster',
})

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={creepster.variable}>
      <body suppressHydrationWarning>
        <Analytics />
        <VintagePostersBackground />
        <Navigation />
        {children}
        <Footer />
      </body>
    </html>
  )
}
