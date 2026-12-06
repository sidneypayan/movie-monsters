'use client'

import { useEffect, useState } from 'react'
import ThemedSelect from '@/components/ThemedSelect'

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
 * Instead, our own menu sets the `googtrans` cookie and reloads; Google's widget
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

  const choose = (next: string) => {
    setLang(next)
    writeLangCookie(next === SOURCE_LANG ? null : next)
    window.location.reload()
  }

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0]

  return (
    <div className="notranslate" translate="no">
      <ThemedSelect
        options={LANGUAGES.map((l) => ({ value: l.code, label: l.label, hint: l.code, lang: l.code }))}
        value={lang}
        onChange={choose}
        ariaLabel={`Langue : ${current.label}`}
        menuLabel="Choisir la langue"
        title="Langue / Language"
        footer="Traduction automatique"
        button={
          <>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
            </svg>
            <span>{current.code}</span>
          </>
        }
      />
      {/* Google's widget must exist for translations to apply, but its own dropdown stays hidden */}
      <div id="google_translate_element" aria-hidden="true" className="mm-gt-hidden" />
    </div>
  )
}
