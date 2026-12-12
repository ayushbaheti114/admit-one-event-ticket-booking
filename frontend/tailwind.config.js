/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#12141F',
        paper: '#EDF0F7',
        ultra: { DEFAULT: '#2D3BE8', dark: '#2330C4', soft: '#E3E6FD' },
        coral: { DEFAULT: '#FF5C47', soft: '#FFE4E0' },
        mint: { DEFAULT: '#0E9F77', soft: '#D8F5EA' },
        stub: '#FFD23F',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        pop: { '0%': { opacity: 0, transform: 'translateY(12px) scale(.97)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: { pop: 'pop .22s ease-out' },
      boxShadow: {
        ticket: '0 1px 0 rgba(18,20,31,.06), 0 10px 24px -12px rgba(45,59,232,.28)',
      },
    },
  },
  plugins: [],
}
