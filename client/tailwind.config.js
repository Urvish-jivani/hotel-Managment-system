/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fbf8f2',
          100: '#f5edd9',
          200: '#edd9b3',
          300: '#e3be85',
          400: '#d7a157',
          500: '#cb8637',
          600: '#b76e2c',
          700: '#945326',
          800: '#794324',
          900: '#643721',
        },
        navy: {
          800: '#0f172a',
          900: '#0b1120',
          950: '#060a12',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif', 'Georgia'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
