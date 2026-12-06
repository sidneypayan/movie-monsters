'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface ThemedOption {
  value: string
  label: string
  /** Small text on the right of the option (e.g. a language code) */
  hint?: string
  /** lang attribute of the option, when its label is in another language */
  lang?: string
}

interface ThemedSelectProps {
  options: ThemedOption[]
  value: string
  onChange: (value: string) => void
  /** Content of the trigger button (the chevron is added after it) */
  button: ReactNode
  /** Accessible name of the button */
  ariaLabel: string
  /** Accessible name of the opened menu */
  menuLabel: string
  title?: string
  /** Optional line under the options */
  footer?: ReactNode
  align?: 'left' | 'right'
  className?: string
}

/**
 * Dropdown in the site's style (dark panel, crimson border and hairline, glowing dot
 * on the selected option), used instead of the browser's grey <select>.
 * Closes on outside click or Escape; arrow keys, Home and End move between options.
 */
export default function ThemedSelect({
  options,
  value,
  onChange,
  button,
  ariaLabel,
  menuLabel,
  title,
  footer,
  align = 'right',
  className = '',
}: ThemedSelectProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    // Focus the selected option when the menu opens
    itemRefs.current[Math.max(0, options.findIndex((o) => o.value === value))]?.focus()
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, options, value])

  const choose = (next: string) => {
    setOpen(false)
    buttonRef.current?.focus()
    if (next !== value) onChange(next)
  }

  const onMenuKey = (e: React.KeyboardEvent, index: number) => {
    const last = options.length - 1
    const target =
      e.key === 'ArrowDown' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowUp' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null
    if (target === null) return
    e.preventDefault()
    itemRefs.current[target]?.focus()
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            setOpen(true)
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        title={title}
        className={`flex items-center gap-1.5 py-2 px-1 font-display text-sm uppercase tracking-[0.15em] transition-colors ${
          open ? 'text-accent-red-light' : 'text-text-primary hover:text-accent-red-light'
        }`}
      >
        {button}
        <svg
          className={`w-3 h-3 opacity-60 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={menuLabel}
          className={`mm-lang-menu absolute ${align === 'right' ? 'right-0' : 'left-0'} top-full mt-3 min-w-52 overflow-hidden rounded-lg border border-accent-red/30 bg-dark-elevated/95 backdrop-blur-md shadow-[0_18px_45px_-12px_rgba(220,38,38,0.35)] z-50`}
        >
          <div className="h-px bg-gradient-to-r from-transparent via-accent-red/80 to-transparent" aria-hidden />
          <ul className="py-2">
            {options.map((o, i) => {
              const active = o.value === value
              return (
                <li key={o.value}>
                  <button
                    ref={(el) => {
                      itemRefs.current[i] = el
                    }}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    lang={o.lang}
                    onClick={() => choose(o.value)}
                    onKeyDown={(e) => onMenuKey(e, i)}
                    className={`w-full flex items-center justify-between gap-4 px-4 py-2.5 text-left font-display text-sm uppercase tracking-[0.12em] whitespace-nowrap outline-none transition-colors focus-visible:bg-accent-red/15 hover:bg-accent-red/10 ${
                      active ? 'text-accent-red-light' : 'text-text-secondary hover:text-text-primary focus-visible:text-text-primary'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-accent-red shadow-[0_0_8px_rgba(220,38,38,0.9)]' : 'bg-transparent'}`}
                        aria-hidden
                      />
                      {o.label}
                    </span>
                    {o.hint && <span className="text-[10px] tracking-[0.2em] text-text-muted">{o.hint}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          {footer && <div className="px-4 py-2 border-t border-dark-border text-[11px] font-serif italic text-text-muted">{footer}</div>}
        </div>
      )}
    </div>
  )
}
