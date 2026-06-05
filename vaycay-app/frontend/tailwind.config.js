/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Vaycay brand palette (extracted from Figma mockups)
        navy: { DEFAULT: '#3F4D6B', dark: '#2A3550', light: '#5A6A88' },
        tan: { DEFAULT: '#A8845A', light: '#D4C2A8', cream: '#E8DEC8' },
        sand: { DEFAULT: '#E8E5DE', light: '#F0EDE6', dark: '#D9D5CC' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 8px rgba(63, 77, 107, 0.08)',
        card: '0 4px 20px rgba(63, 77, 107, 0.10)',
      },
    },
  },
  plugins: [],
}
