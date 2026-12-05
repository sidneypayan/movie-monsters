'use client'

import { useEffect, useState } from 'react'

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
    google?: {
      translate: {
        TranslateElement: new (
          options: {
            pageLanguage: string
            includedLanguages: string
            layout: number
            autoDisplay: boolean
          },
          elementId: string,
        ) => void
      }
    }
  }
}

const SOURCE_LANG = 'fr'

const LANGUAGES = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Português' },
]

/** Google Translate stores the active translation in the `googtrans` cookie, e.g. "/fr/en". */
function readCurrentLang(): string {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/)
  const target = match ? decodeURIComponent(match[1]).split('/')[2] : ''
  return target && target !== SOURCE_LANG ? target : SOURCE_LANG
}

/** Google sets the cookie on both the host and the parent domain: write/clear both. */
function writeLangCookie(lang: string | null) {
  const host = window.location.hostname
  const domains = ['', host, `.${host.replace(/^www\./, '')}`]
  for (const domain of domains) {
    const domainAttr = domain ? `; domain=${domain}` : ''
    document.cookie = lang
      ? `googtrans=/${SOURCE_LANG}/${lang}; path=/${domainAttr}`
      : `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domainAttr}`
  }
}

/**
 * Language switcher backed by Google Translate.
 *
 * Google's own dropdown is unreliable: after choosing "Français" to go back, the next
 * language choice is swallowed (the page is first "restored", a second click is needed).
 * Instead, our own <select> sets the `googtrans` cookie and reloads; Google's widget
 * (loaded but hidden) applies the translation on page load.
 */
export default function GoogleTranslate() {
  const [lang, setLang] = useState(SOURCE_LANG)

  useEffect(() => {
    setLang(readCurrentLang())

    // Avoid re-initializing if already loaded
    if (document.getElementById('google-translate-script')) return

    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: SOURCE_LANG,
            includedLanguages: LANGUAGES.map((l) => l.code).join(','),
            layout: 1, // HORIZONTAL
            autoDisplay: false,
          },
          'google_translate_element',
        )
      }
    }

    const script = document.createElement('script')
    script.id = 'google-translate-script'
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    script.async = true
    document.body.appendChild(script)
  }, [])

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const next = event.target.value
    if (next === lang) return
    setLang(next)
    writeLangCookie(next === SOURCE_LANG ? null : next)
    window.location.reload()
  }

  return (
    <>
      <select
        value={lang}
        onChange={handleChange}
        aria-label="Langue / Language"
        translate="no"
        className="notranslate mm-lang-select"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
      {/* Google's widget must exist for translations to apply, but its own dropdown stays hidden */}
      <div id="google_translate_element" aria-hidden="true" className="mm-gt-hidden" />
    </>
  )
}
