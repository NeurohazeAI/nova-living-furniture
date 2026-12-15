/** Brand colours are CSS variables (set from Admin > Settings > Appearance) so they update live. */
const c = (v) => `rgb(var(${v}) / <alpha-value>)`;
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: { DEFAULT: c('--ivory'), deep: c('--ivory-deep') },
        ink: { DEFAULT: c('--ink'), soft: c('--ink-soft') },
        olive: { DEFAULT: c('--olive'), deep: c('--olive-deep') },
        gold: { DEFAULT: c('--gold'), deep: c('--gold-deep') },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Jost"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        arSerif: ['"Noto Naskh Arabic"', '"Amiri"', 'Georgia', 'serif'],
        arSans: ['"IBM Plex Sans Arabic"', '"Segoe UI"', 'Tahoma', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(var(--ink) / 0.05), 0 8px 24px -8px rgb(var(--ink) / 0.12)',
        lift: '0 2px 4px rgb(var(--ink) / 0.06), 0 22px 44px -16px rgb(var(--ink) / 0.22)',
      },
      borderRadius: { card: '18px' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: { shimmer: 'shimmer 1.6s infinite' },
    },
  },
  plugins: [],
};
