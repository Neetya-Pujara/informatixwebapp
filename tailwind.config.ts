import type { Config } from 'tailwindcss';

// Informatix Girls / Informatix Garden design tokens (from the approved preview).
// The old colour names are kept so every page restyles from this one file:
//   purple = ink (text, dark surfaces), plum/night = the deep violet hero colours,
//   pink   = brand pink (deep = accessible pink for small text),
//   lime   = mint tint, sun = peach tint, cream = page background,
//   dusty  = muted body text. ember (orange) and leaf (green) are the accent CTAs.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './content/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        purple: { DEFAULT: '#160D33' },
        night: { DEFAULT: '#1E1042' },
        plum: { DEFAULT: '#311068' },
        violet: { DEFAULT: '#6D28D9', soft: '#F3E8FF', line: '#E9D5FF', edge: '#DDD6FE' },
        pink: { DEFAULT: '#DB2777', deep: '#BE185D', soft: '#FFE4F0', hot: '#EC4899', light: '#FBCFE8' },
        lime: { DEFAULT: '#D1FAE5' },
        sun: { DEFAULT: '#FFEDD5' },
        sky: { soft: '#E0F2FE', deep: '#075985' },
        ember: { DEFAULT: '#C2410C' },
        leaf: { DEFAULT: '#047857' },
        cream: { DEFAULT: '#FAF7FF' },
        olive: { DEFAULT: '#6D28D9' },
        dusty: { DEFAULT: '#3B335C' },
      },
      fontFamily: {
        display: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 16px 40px rgba(124,58,237,.12)',
        hard: '0 16px 40px rgba(124,58,237,.12)',
        'hard-pink': '0 16px 40px rgba(219,39,119,.14)',
        'hard-lime': '0 16px 40px rgba(124,58,237,.12)',
      },
      backgroundImage: {
        brand: 'linear-gradient(135deg,#DB2777,#7C3AED)',
        hero: 'radial-gradient(circle at 85% 15%, rgba(236,72,153,.32), transparent 45%), radial-gradient(circle at 12% 85%, rgba(56,189,248,.24), transparent 42%), linear-gradient(135deg,#1E1042,#311068)',
        'hero-soft': 'radial-gradient(circle at 85% 15%, rgba(236,72,153,.32), transparent 45%), linear-gradient(135deg,#1E1042,#311068)',
      },
    },
  },
  plugins: [],
};

export default config;
