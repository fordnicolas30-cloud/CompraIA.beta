/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(129, 140, 248, 0.4), 0 20px 60px rgba(99, 102, 241, 0.25)',
      },
    },
  },
  plugins: [],
}
