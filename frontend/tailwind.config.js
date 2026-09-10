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
        // Core palette — warm ivory + elegant maroon-red signature accent
        // Maroon is used for navigation states, buttons, focus accents, and section highlights.
        ivory: '#FBF8F6',
        surface: '#FFFDFC',
        ink: '#231A1D',
        'ink-soft': '#74666A',
        border: '#E8DDDF',
        maroon: {
          DEFAULT: '#7A1F2B',
          soft: '#F4E6E9',
          dark: '#4E1018',
        },
        gold: {
          DEFAULT: '#C89B3C',
          soft: '#F8EED8',
        },
        // Dark mode surfaces
        night: {
          bg: '#171214',
          surface: '#21191C',
          ink: '#F7F1F2',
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
