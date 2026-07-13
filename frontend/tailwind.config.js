/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Core palette — warm ivory + deep emerald-teal signature accent
        // (deliberately avoiding the generic cream+terracotta / black+neon defaults)
        ivory: '#FAFAF8',
        surface: '#FFFFFF',
        ink: '#1C1B1F',
        'ink-soft': '#6B6B70',
        border: '#E5E2DA',
        teal: {
          DEFAULT: '#1F5C57',
          soft: '#E7F0EE',
          dark: '#123936',
        },
        gold: {
          DEFAULT: '#D9A441',
          soft: '#FBF1DD',
        },
        // Dark mode surfaces
        night: {
          bg: '#14181A',
          surface: '#1C2224',
          ink: '#F2F1EC',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(28,27,31,0.04), 0 8px 24px -12px rgba(28,27,31,0.12)',
        cardHover: '0 4px 10px rgba(28,27,31,0.06), 0 16px 32px -12px rgba(28,27,31,0.18)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
