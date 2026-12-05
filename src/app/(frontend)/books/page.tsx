import type { Metadata } from 'next'
import BooksPage from '@/components/BooksPage'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

export const metadata: Metadata = {
  title: "Livres",
  description: "Les livres de l'auteur de Movie Monsters, consacrés au cinéma d'horreur et fantastique.",
  alternates: { canonical: '/books' },
  openGraph: { url: '/books', title: "Livres", description: "Les livres de l'auteur de Movie Monsters, consacrés au cinéma d'horreur et fantastique." },
}

export default async function FrontendBooksPage() {
  return <BooksPage />
}
