'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SearchResult } from '@/app/api/search/route'

/**
 * Magnifier button in the navigation + instant search overlay.
 * Opens with the button, "/" or Ctrl/Cmd+K; closes with Escape, a click outside or navigation.
 */
export default function SearchDialog() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const pathname = usePathname()

  const close = useCallback(() => setOpen(false), [])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setOpen(true)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Close after navigating
  useEffect(() => setOpen(false), [pathname])

  // Focus the field and lock page scroll while open
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  // Debounced search
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setTotal(0)
      setLoading(false)
      return
    }
    setLoading(true)
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        const data = (await res.json()) as { docs: SearchResult[]; totalDocs: number }
        setResults(data.docs)
        setTotal(data.totalDocs)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setResults([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const q = query.trim()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Rechercher"
        title="Rechercher (/)"
        className="p-2 text-text-primary hover:text-accent-red-light transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m20 20-3.5-3.5" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-start justify-center px-4 pt-[12vh]"
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Rechercher un article"
            className="w-full max-w-2xl rounded-2xl border border-accent-red/30 bg-dark-surface shadow-[0_30px_80px_-20px_rgba(220,38,38,0.35)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 border-b border-dark-border">
              <svg className="w-5 h-5 text-text-muted flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Un film, un monstre, un studio…"
                aria-label="Rechercher"
                className="flex-1 bg-transparent py-5 text-lg text-text-primary placeholder:text-text-muted outline-none"
              />
              <button
                type="button"
                onClick={close}
                className="font-display text-xs uppercase tracking-[0.15em] text-text-muted hover:text-text-primary border border-dark-border rounded px-2 py-1"
              >
                Échap
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto" aria-live="polite">
              {q.length < 2 ? (
                <p className="px-5 py-8 text-center font-serif italic text-text-muted">
                  Tapez au moins deux lettres.
                </p>
              ) : loading && results.length === 0 ? (
                <p className="px-5 py-8 text-center text-text-muted">Recherche…</p>
              ) : results.length === 0 ? (
                <p className="px-5 py-8 text-center font-serif italic text-text-secondary">
                  Aucun résultat pour « {q} ».
                </p>
              ) : (
                <>
                  <ul className="py-2">
                    {results.map((r) => (
                      <li key={`${r.collection}-${r.id}`}>
                        <Link
                          href={`/${r.collection}/${r.slug}`}
                          className="flex items-center gap-4 px-5 py-3 hover:bg-dark-elevated focus:bg-dark-elevated outline-none transition-colors"
                        >
                          <div className="w-10 aspect-[2/3] flex-shrink-0 rounded overflow-hidden bg-dark-bg">
                            {r.image && (
                              // eslint-disable-next-line @next/next/no-img-element -- tiny thumbnail served unoptimized from R2
                              <img src={r.image} alt="" loading="lazy" className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display uppercase tracking-wide text-text-primary truncate">{r.title}</p>
                            <p className="text-xs uppercase tracking-[0.15em] text-accent-red-light">
                              {r.collection === 'dossiers' ? 'Dossier' : r.category ?? 'Article'}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {total > results.length && (
                    <p className="px-5 pb-4 text-xs text-text-muted text-center">
                      {results.length} premiers résultats sur {total}. Précisez votre recherche.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
