/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tuBlue: '#347fe5',
        ink: '#050505',
        paper: '#f5f5f2',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 55px rgba(0,0,0,.22)',
      },
    },
  },
  plugins: [],
}

