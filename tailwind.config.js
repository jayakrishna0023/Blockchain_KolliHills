/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'playfair': ['"Playfair Display"', 'serif'],
        'lato': ['"Lato"', 'sans-serif'],
      },
      colors: {
        'brand-green': '#059669',
        'brand-light': '#f0fdf4',
        'brand-dark': '#065f46',
        'brand-brown': '#4d4038',
        'brand-beige': '#f5f5f5',
      },
    },
  },
  plugins: [],
}

