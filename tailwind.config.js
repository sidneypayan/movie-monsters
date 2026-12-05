/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#1A1A1A',
          surface: '#242424',
          elevated: '#2E2E2E',
          border: '#3A3A3A',
        },
        gothic: {
          purple: '#1A0A1F',
          'purple-light': '#2D1B3D',
          crimson: '#4A0E0E',
          'crimson-light': '#6B1818',
        },
        accent: {
          red: '#DC143C',
          'red-light': '#F2556B', // red for small text (AA contrast)
          'red-dark': '#8B0000',
          purple: '#9D4EDD',
          'purple-light': '#B57EEA', // purple for small text (AA contrast)
          gold: '#D4AF37',
        },
        text: {
          primary: '#F5F5F5',
          secondary: '#B8A0B8',
          muted: '#A898A8', // was #6B5B6B (2.8:1, unreadable)
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
          },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
