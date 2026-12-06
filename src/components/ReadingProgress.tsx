'use client'

import { useEffect, useRef } from 'react'

/**
 * Thin crimson bar at the very top of the window that fills as the reader goes
 * through the text (the `.post-body` block, not the whole page: the hero, share
 * buttons and related posts don't count). Decorative, so hidden from screen readers.
 */
export default function ReadingProgress({ target = '.post-body' }: { target?: string }) {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = document.querySelector<HTMLElement>(target)
    const bar = barRef.current
    if (!body || !bar) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = body.getBoundingClientRect()
      // 0 when the text reaches the top of the window, 1 when its end reaches the bottom
      const distance = rect.height - window.innerHeight
      const progress = distance <= 0 ? (rect.top <= 0 ? 1 : 0) : -rect.top / distance
      const clamped = Math.min(1, Math.max(0, progress))
      bar.style.transform = `scaleX(${clamped})`
      bar.style.opacity = clamped > 0 ? '1' : '0'
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // Images and galleries change the text's height as they load
    const observer = new ResizeObserver(schedule)
    observer.observe(body)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
    }
  }, [target])

  return (
    <div className="fixed top-0 inset-x-0 h-[3px] z-[60] pointer-events-none" aria-hidden>
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-accent-red/70 via-accent-red to-accent-red-light shadow-[0_0_10px_rgba(220,38,38,0.8)] transition-opacity duration-300"
        style={{ transform: 'scaleX(0)', opacity: 0 }}
      />
    </div>
  )
}
