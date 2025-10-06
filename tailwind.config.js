/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'github-green': {
          100: '#39d353',
          200: '#26a641',
          300: '#1e7e34',
          400: '#0d4429',
        }
      }
    },
  },
  plugins: [],
}
