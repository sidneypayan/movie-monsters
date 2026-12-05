import type { Metadata } from 'next'
import AboutPage from '@/components/AboutPage'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

export const metadata: Metadata = {
  title: "À propos",
  description: "Qui se cache derrière Movie Monsters : biographie de l'auteur et passion pour le cinéma d'horreur et fantastique.",
  alternates: { canonical: '/about' },
  openGraph: { url: '/about', title: "À propos", description: "Qui se cache derrière Movie Monsters : biographie de l'auteur et passion pour le cinéma d'horreur et fantastique." },
}

export default async function FrontendAboutPage() {
  return <AboutPage />
}
