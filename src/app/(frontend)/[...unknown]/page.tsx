import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// not-found.tsx's own metadata is ignored when the 404 comes from this
// catch-all, so the page sets the tab title itself.
export const metadata: Metadata = {
  title: 'Page introuvable',
  robots: { index: false },
}

/**
 * Catch-all for URLs that match no route, so they get the themed 404 page
 * (src/app/(frontend)/not-found.tsx) inside the site layout instead of
 * Next.js' default black "This page could not be found".
 * More specific routes (/articles, /admin, /api, public files…) always win.
 */
export default function UnknownPage() {
  notFound()
}
