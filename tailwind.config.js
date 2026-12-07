/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0b0c0e', 2: '#111316', 3: '#171a1e' },
        line: 'rgba(255,255,255,0.07)',
        fg: { DEFAULT: '#f1f2f4', muted: '#8c929b', faint: '#5d636c' },
        accent: { DEFAULT: '#ff7a1a', soft: 'rgba(255,122,26,0.12)' },
        rival: { DEFAULT: '#8fb4da', soft: 'rgba(143,180,218,0.12)' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Barlow Semi Condensed"', '"Arial Narrow"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
