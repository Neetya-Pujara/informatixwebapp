import type { Config } from 'tailwindcss';

// Brand colours from the InformatixGirls colour kit.
// "pinkdeep" is an addition: the kit's Hot Pink is too light for small text
// on cream (about 3:1 contrast), so small pink links use this darker shade.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './content/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        purple: { DEFAULT: '#2D1B4D' },
        pink: { DEFAULT: '#EE4F82', deep: '#C8245F', soft: '#FDEFF4' },
        lime: { DEFAULT: '#D4FF5A' },
        sun: { DEFAULT: '#F9DD6F' },
        cream: { DEFAULT: '#FDFCF8' },
        plum: { DEFAULT: '#352A52' },
        olive: { DEFAULT: '#666B54' },
        dusty: { DEFAULT: '#5B5470' },
      },
      fontFamily: {
        display: ['var(--font-baloo)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        hard: '6px 6px 0 0 #F9DD6F',
        'hard-pink': '5px 5px 0 0 #EE4F82',
        'hard-lime': '6px 6px 0 0 #D4FF5A',
      },
    },
  },
  plugins: [],
};

export default config;
