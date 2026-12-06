'use client'

import { useEffect, useState } from 'react'

interface ShareButtonsProps {
  url: string
  title: string
}

const buttonClass =
  'group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-accent-red/35 bg-dark-elevated/60 backdrop-blur-sm font-display text-sm uppercase tracking-[0.15em] text-text-primary transition-all duration-300 hover:border-accent-red hover:bg-accent-red/15 hover:text-accent-red-light hover:shadow-[0_0_20px_-4px_rgba(220,38,38,0.6)] focus-visible:outline-none focus-visible:border-accent-red'

/** Share links (X, Facebook) plus a "copy link" button, styled like the rest of the site. */
export default function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2500)
    return () => clearTimeout(t)
  }, [copied])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // Clipboard refused (old browser, insecure context): select-and-copy fallback
      window.prompt('Copiez le lien :', url)
    }
  }

  const shareLinks = {
    x: `https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  }

  return (
    <div className="flex flex-wrap gap-3">
      <a href={shareLinks.x} target="_blank" rel="noopener noreferrer" className={buttonClass} aria-label="Partager sur X">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span>X</span>
      </a>
      <a href={shareLinks.facebook} target="_blank" rel="noopener noreferrer" className={buttonClass} aria-label="Partager sur Facebook">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
        </svg>
        <span>Facebook</span>
      </a>
      <button type="button" onClick={copyLink} className={buttonClass}>
        {copied ? (
          <svg className="w-4 h-4 text-accent-red-light" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 14a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07l-1 1M14 10a5 5 0 00-7.07 0l-3 3a5 5 0 007.07 7.07l1-1" />
          </svg>
        )}
        <span aria-live="polite">{copied ? 'Lien copié' : 'Copier le lien'}</span>
      </button>
    </div>
  )
}
