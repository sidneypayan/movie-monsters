import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import BackToTop from '@/components/BackToTop'
import VintagePostersBackground from '@/components/VintagePostersBackground'
import { Analytics } from '@vercel/analytics/react'
import { Creepster, Lora, Oswald } from 'next/font/google'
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

// Headings, navigation, labels: condensed poster lettering (Creepster stays for the logo and big titles)
const oswald = Oswald({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-display',
})

// Article text: a serif made for reading on screen
const lora = Lora({
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-serif',
})

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${creepster.variable} ${oswald.variable} ${lora.variable}`}>
      <body suppressHydrationWarning>
        <Analytics />
        <VintagePostersBackground />
        {/* Old-film atmosphere: grain + vignette (decorative, never blocks clicks) */}
        <div className="film-vignette" aria-hidden />
        <div className="film-grain" aria-hidden />
        <Navigation />
        {children}
        <Footer />
        <BackToTop />
      </body>
    </html>
  )
}
