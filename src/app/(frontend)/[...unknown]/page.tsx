import { notFound } from 'next/navigation'

/**
 * Catch-all for URLs that match no route, so they get the themed 404 page
 * (src/app/(frontend)/not-found.tsx) inside the site layout instead of
 * Next.js' default black "This page could not be found".
 * More specific routes (/articles, /admin, /api, public files…) always win.
 */
export default function UnknownPage() {
  notFound()
}
