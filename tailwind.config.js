/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        emeraldBrand: {
          DEFAULT: '#145A42',
          dark: '#103B2E',
          light: '#E9F5EE',
        },
        goldAccent: '#D6AD55',
        ivoryBg: '#F7F9F6',
        inkText: '#202A25',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        arabic: ['Noto Naskh Arabic', 'serif'],
      },
    },
  },
  plugins: [],
};
