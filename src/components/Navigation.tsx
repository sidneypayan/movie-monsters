'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import GoogleTranslate from '@/components/GoogleTranslate'
import SearchDialog from '@/components/SearchDialog'

const LINKS = [
  { href: '/', label: 'Accueil' },
  { href: '/dossiers', label: 'Dossiers' },
  { href: '/books', label: 'Livres' },
  { href: '/about', label: 'À propos' },
]

const linkClass =
  'font-display text-base uppercase tracking-[0.15em] text-text-primary hover:text-accent-red-light transition-colors'

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close the mobile menu after navigating
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const solidBackground = isScrolled || menuOpen

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      solidBackground ? 'bg-dark-bg/95 backdrop-blur-md border-b border-dark-border' : 'bg-transparent'
    }`}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center gap-4 py-4 md:py-6">
          {/* Logo */}
          <Link
            href="/"
            className="text-xl md:text-2xl font-light text-text-primary hover:text-white transition-colors neo-gothic-title whitespace-nowrap flicker-on-hover"
          >
            MOVIE MONSTERS
          </Link>

          <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-8">
              {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Search: visible on every screen size */}
            <SearchDialog />

            {/* Language switcher: rendered once, visible on every screen size */}
            <div className="md:ml-4 md:border-l md:border-dark-border md:pl-4">
              <GoogleTranslate />
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="md:hidden p-2 -mr-2 text-text-primary hover:text-accent-red transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div id="mobile-menu" className="md:hidden flex flex-col gap-5 pb-6 pt-2 border-t border-dark-border">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
