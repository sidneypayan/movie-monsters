'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import GoogleTranslate from '@/components/GoogleTranslate'
import SearchDialog from '@/components/SearchDialog'

const LINKS = [
  { href: '/', label: 'Accueil' },
  { href: '/articles', label: 'Articles' },
  { href: '/dossiers', label: 'Dossiers' },
  { href: '/books', label: 'Livres' },
  { href: '/about', label: "L'auteur" },
]

/** Which top-level section a path belongs to (category pages live under "Articles"). */
function isActive(href: string, pathname: string) {
  if (href === '/') return pathname === '/'
  if (href === '/articles') return pathname.startsWith('/articles') || pathname.startsWith('/category')
  return pathname === href || pathname.startsWith(`${href}/`)
}

// Desktop link: crimson underline that grows from the centre on hover, stays on the active page
const desktopLinkClass = (active: boolean) =>
  `relative py-1 font-display text-[15px] uppercase tracking-[0.15em] transition-colors
   after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-px after:origin-center after:transition-transform after:duration-300
   after:bg-gradient-to-r after:from-transparent after:via-accent-red after:to-transparent
   ${active
     ? 'text-accent-red-light after:scale-x-100 after:shadow-[0_0_8px_rgba(220,38,38,0.9)]'
     : 'text-text-primary hover:text-accent-red-light after:scale-x-0 hover:after:scale-x-100'}`

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close the mobile menu after navigating
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const solidBackground = isScrolled || menuOpen

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solidBackground
          ? 'bg-dark-bg/90 backdrop-blur-md shadow-[0_10px_30px_-15px_rgba(0,0,0,0.9)]'
          : 'bg-gradient-to-b from-dark-bg/70 to-transparent'
      }`}
    >
      {/* Crimson hairline under the bar once it turns solid */}
      <div
        className={`absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent-red/50 to-transparent transition-opacity duration-300 ${
          solidBackground ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden
      />

      <div className="container mx-auto px-4">
        <div
          className={`flex justify-between items-center gap-4 transition-all duration-300 ${
            isScrolled ? 'py-3 md:py-4' : 'py-4 md:py-6'
          }`}
        >
          {/* Logo: same two-tone wordmark as the homepage title */}
          <Link
            href="/"
            aria-label="Movie Monsters, accueil"
            translate="no"
            className="notranslate text-xl md:text-2xl font-light neo-gothic-title whitespace-nowrap group"
          >
            <span className="text-text-primary">MOVIE</span>
            <span className="text-accent-red drop-shadow-[0_0_12px_rgba(220,38,38,0.45)] transition-[filter] duration-500 group-hover:drop-shadow-[0_0_18px_rgba(220,38,38,0.9)]">MONSTERS</span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-3 md:gap-5">
            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-7 lg:gap-9 mr-2">
              {LINKS.map((link) => {
                const active = isActive(link.href, pathname)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={desktopLinkClass(active)}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            {/* Search: visible on every screen size */}
            <SearchDialog />

            {/* Language switcher: rendered once, visible on every screen size */}
            <div className="md:border-l md:border-accent-red/20 md:pl-4">
              <GoogleTranslate />
            </div>

            {/* Mobile menu button: three bars that turn into a cross */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className={`md:hidden relative w-10 h-10 -mr-2 flex items-center justify-center transition-colors ${
                menuOpen ? 'text-accent-red-light' : 'text-text-primary hover:text-accent-red-light'
              }`}
            >
              <span className="relative block w-5 h-3.5" aria-hidden>
                <span
                  className={`absolute left-0 h-0.5 w-full rounded bg-current transition-all duration-300 ${
                    menuOpen ? 'top-1.5 rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 top-1.5 h-0.5 rounded bg-current transition-all duration-300 ${
                    menuOpen ? 'w-0 opacity-0' : 'w-3/4 opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 h-0.5 w-full rounded bg-current transition-all duration-300 ${
                    menuOpen ? 'top-1.5 -rotate-45' : 'top-3'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div id="mobile-menu" className="mm-mobile-menu md:hidden pb-6">
            <ul className="rounded-lg border border-accent-red/25 bg-dark-elevated/70 overflow-hidden">
              <li className="h-px bg-gradient-to-r from-transparent via-accent-red/80 to-transparent" aria-hidden />
              {LINKS.map((link) => {
                const active = isActive(link.href, pathname)
                return (
                  <li key={link.href} className="border-b border-dark-border last:border-b-0">
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between px-5 py-4 font-display text-base uppercase tracking-[0.15em] transition-colors ${
                        active
                          ? 'text-accent-red-light bg-accent-red/10'
                          : 'text-text-primary hover:bg-accent-red/10 hover:text-accent-red-light'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            active ? 'bg-accent-red shadow-[0_0_8px_rgba(220,38,38,0.9)]' : 'bg-text-muted/40'
                          }`}
                          aria-hidden
                        />
                        {link.label}
                      </span>
                      <span className="text-text-muted" aria-hidden>{'→'}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </nav>
  )
}
