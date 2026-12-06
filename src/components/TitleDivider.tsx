import type { ReactNode } from 'react'

/**
 * Themed underline for section titles, placed inside a heading that has the
 * `oozing-divider has-motif` classes (they hide the default line and cross).
 * Each section has its own motif; the animations live in globals.css (mm-*)
 * and stop when the visitor asks for reduced motion.
 */
export type Motif = 'film' | 'blood' | 'stitch' | 'web' | 'bat' | 'claw'

const glow = (px: number, alpha = 0.8) => ({ filter: `drop-shadow(0 0 ${px}px rgba(220,20,60,${alpha}))` })

// lineY: height in the drawing of its horizontal line, which sits where the
// default divider line was (the bottom of the heading's padding)
const MOTIFS: Record<Motif, { lineY: number; svg: ReactNode }> = {
  film: {
    lineY: 22,
    svg: (
      <svg viewBox="0 0 320 44" width="320" height="44" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent)' }}>
        <defs>
          <pattern id="mm-film-perf" width="14" height="44" patternUnits="userSpaceOnUse">
            <rect x="3.5" y="3" width="7" height="5" rx="1.2" fill="#2E2E2E" />
            <rect x="3.5" y="36" width="7" height="5" rx="1.2" fill="#2E2E2E" />
          </pattern>
          <radialGradient id="mm-film-lamp" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0" stopColor="#5A0F1A" />
            <stop offset="1" stopColor="#1A0508" />
          </radialGradient>
        </defs>
        <rect width="320" height="44" fill="#0B0B0B" />
        <rect y="0.5" width="320" height="43" fill="none" stroke="#6B1818" />
        <rect className="mm-film-perfs" x="-14" width="348" height="44" fill="url(#mm-film-perf)" />
        <g fill="#161616" stroke="#2A2A2A" strokeWidth="0.8">
          <rect x="48" y="11" width="40" height="22" rx="1.5" />
          <rect x="94" y="11" width="40" height="22" rx="1.5" />
          <rect x="186" y="11" width="40" height="22" rx="1.5" />
          <rect x="232" y="11" width="40" height="22" rx="1.5" />
        </g>
        <g className="mm-film-lit">
          <rect x="140" y="11" width="40" height="22" rx="1.5" fill="url(#mm-film-lamp)" stroke="#C8102E" strokeWidth="0.8" />
          <path d="M159 14h2v17h-2zM155 24h10v1.6h-10z" fill="#DC143C" style={glow(3, 0.9)} />
        </g>
      </svg>
    ),
  },
  blood: {
    lineY: 8,
    svg: (
      <svg viewBox="0 0 300 44" width="300" height="44">
        <defs>
          <linearGradient id="mm-blood-line" x1="0" x2="1">
            <stop offset="0" stopColor="#8B0000" stopOpacity="0" />
            <stop offset="0.5" stopColor="#C8102E" />
            <stop offset="1" stopColor="#8B0000" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect y="7" width="300" height="2.5" rx="1.2" fill="url(#mm-blood-line)" />
        <g fill="#B0102E" style={glow(3, 0.4)}>
          <rect x="96" y="8" width="3" height="8" rx="1.5" />
          <circle cx="97.5" cy="16" r="2.4" />
          <g className="mm-blood-ooze">
            <rect x="128" y="8" width="4" height="12" rx="2" />
            <circle cx="130" cy="20" r="3.4" />
          </g>
          <rect x="166" y="8" width="3" height="6" rx="1.5" />
          <circle cx="167.5" cy="14" r="2.2" />
          <g className="mm-blood-ooze2">
            <rect x="196" y="8" width="4" height="14" rx="2" />
            <circle cx="198" cy="22" r="3.6" />
          </g>
          <circle className="mm-blood-fall" cx="198" cy="27" r="2.6" />
        </g>
      </svg>
    ),
  },
  stitch: {
    lineY: 25,
    svg: (
      <svg viewBox="0 0 330 50" width="330" height="50">
        <path d="M24 25 Q 90 19 165 25 T 306 25" fill="none" stroke="#5A1414" strokeWidth="5" strokeLinecap="round" />
        <path d="M24 25 Q 90 19 165 25 T 306 25" fill="none" stroke="#C8102E" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
        <g className="mm-stitch" stroke="#D9CFC4" strokeWidth="1.8" strokeLinecap="round">
          {[
            [40, 16, 32], [62, 16, 31], [84, 15, 30], [106, 15, 30], [128, 16, 31], [150, 17, 32],
            [172, 18, 33], [194, 18, 34], [216, 18, 33], [238, 17, 32], [260, 17, 32], [282, 17, 32],
          ].map(([x, y1, y2], i) => (
            <line key={x} x1={x} y1={y1} x2={x + 6} y2={y2} style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </g>
        <rect x="2" y="22" width="14" height="6" rx="1" fill="#4A4A4A" />
        <rect y="16" width="8" height="18" rx="2" fill="#6E6E6E" stroke="#2A2A2A" />
        <rect x="314" y="22" width="14" height="6" rx="1" fill="#4A4A4A" />
        <rect x="322" y="16" width="8" height="18" rx="2" fill="#6E6E6E" stroke="#2A2A2A" />
        <g fill="none" stroke="#FFE7EC" strokeWidth="1.4" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 4px #DC143C)' }}>
          <path className="mm-spark" d="M-4 8 l6 6 -3 1 5 6" />
          <path className="mm-spark" d="M334 8 l-6 6 3 1 -5 6" style={{ animationDelay: '1.6s' }} />
        </g>
      </svg>
    ),
  },
  web: {
    lineY: 10,
    svg: (
      <svg viewBox="0 0 320 44" width="320" height="44">
        <defs>
          <linearGradient id="mm-web-silk" x1="0" x2="1">
            <stop offset="0" stopColor="#C8102E" stopOpacity="0.15" />
            <stop offset="0.5" stopColor="#DC143C" />
            <stop offset="1" stopColor="#C8102E" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path d="M10 10 Q160 16 310 10" fill="none" stroke="url(#mm-web-silk)" strokeWidth="1.2" />
        <g fill="none" stroke="#9A8A9A" strokeWidth="0.7" opacity="0.55">
          <path d="M10 10 L10 40 M10 10 L30 36 M10 10 L42 26 M10 10 L50 12" />
          <path d="M10 22 Q17 21 19 18 Q24 17 25 14 Q29 13 31 11" />
          <path d="M10 31 Q22 29 26 24 Q34 21 36 17 Q42 15 45 11" />
          <path d="M310 10 L310 40 M310 10 L290 36 M310 10 L278 26 M310 10 L270 12" />
          <path d="M310 22 Q303 21 301 18 Q296 17 295 14 Q291 13 289 11" />
          <path d="M310 31 Q298 29 294 24 Q286 21 284 17 Q278 15 275 11" />
        </g>
        <rect className="mm-web-thread" x="159.6" y="13" width="0.8" height="16" fill="#B8A0B8" opacity="0.7" />
        <g className="mm-web-spider" stroke="#DC143C" strokeWidth="1.1" strokeLinecap="round" fill="none" style={glow(4, 0.7)}>
          <path d="M157 32 L149 26 L146 29 M157 34 L148 32 L145 36 M157 36 L149 38 L147 43 M158 37 L152 43 L151 47" />
          <path d="M163 32 L171 26 L174 29 M163 34 L172 32 L175 36 M163 36 L171 38 L173 43 M162 37 L168 43 L169 47" />
          <circle cx="160" cy="30.5" r="2.6" fill="#DC143C" stroke="none" />
          <ellipse cx="160" cy="36.5" rx="4.2" ry="5" fill="#B0102E" stroke="none" />
        </g>
      </svg>
    ),
  },
  bat: {
    lineY: 27,
    svg: (
      <svg viewBox="0 0 300 40" width="300" height="40">
        <defs>
          <linearGradient id="mm-bat-l" x1="0" x2="1">
            <stop offset="0" stopColor="#8B0000" stopOpacity="0" />
            <stop offset="1" stopColor="#DC143C" />
          </linearGradient>
          <linearGradient id="mm-bat-r" x1="0" x2="1">
            <stop offset="0" stopColor="#DC143C" />
            <stop offset="1" stopColor="#8B0000" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect y="27" width="108" height="1" fill="url(#mm-bat-l)" />
        <rect x="192" y="27" width="108" height="1" fill="url(#mm-bat-r)" />
        <g className="mm-bat-body" fill="#DC143C" style={glow(5, 0.75)}>
          <g className="mm-bat-wings">
            <path d="M147 19 C 138 9, 124 7, 114 13 C 119 15, 121 18, 120 22 C 125 19, 130 20, 132 24 C 136 20, 141 20, 145 23 Z" />
            <path d="M153 19 C 162 9, 176 7, 186 13 C 181 15, 179 18, 180 22 C 175 19, 170 20, 168 24 C 164 20, 159 20, 155 23 Z" />
          </g>
          <ellipse cx="150" cy="21" rx="3.6" ry="6" />
          <path d="M147 15.5 L146.6 11 L148.8 13.6 Z M153 15.5 L153.4 11 L151.2 13.6 Z" />
          <circle cx="150" cy="15.5" r="3" />
        </g>
      </svg>
    ),
  },
  claw: {
    lineY: 36,
    svg: (
      <svg viewBox="0 0 300 56" width="300" height="56">
        <defs>
          <linearGradient id="mm-claw-cut" x1="0" x2="1">
            <stop offset="0" stopColor="#8B0000" stopOpacity="0" />
            <stop offset="0.25" stopColor="#C8102E" />
            <stop offset="0.7" stopColor="#DC143C" />
            <stop offset="1" stopColor="#F2556B" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <g fill="url(#mm-claw-cut)" style={glow(6, 0.55)}>
          <path className="mm-claw" d="M70 26 Q150 13 238 6 Q152 19 70 26Z" />
          <path className="mm-claw" d="M60 38 Q145 25 232 18 Q147 31 60 38Z" style={{ animationDelay: '.12s' }} />
          <path className="mm-claw" d="M66 50 Q150 37 236 30 Q152 43 66 50Z" style={{ animationDelay: '.24s' }} />
        </g>
        <g fill="#3A0A0E" opacity="0.9">
          <path className="mm-claw" d="M90 24.4 Q150 15 222 9 Q152 17.8 90 24.4Z" />
          <path className="mm-claw" d="M80 36.4 Q145 27 216 21 Q147 29.8 80 36.4Z" style={{ animationDelay: '.12s' }} />
          <path className="mm-claw" d="M86 48.4 Q150 39 220 33 Q152 41.8 86 48.4Z" style={{ animationDelay: '.24s' }} />
        </g>
      </svg>
    ),
  },
}

export default function TitleDivider({ motif }: { motif: Motif }) {
  const { lineY, svg } = MOTIFS[motif]
  return (
    <span className="mm-motif" style={{ top: `calc(100% - ${lineY}px)` }} aria-hidden="true">
      {svg}
    </span>
  )
}
