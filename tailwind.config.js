/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        podium: ['"FSP DEMO - PODIUM Sharp 4.11"', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      colors: {
        // Dark gaming surfaces (near-black → elevated panels)
        ink: {
          950: '#08080c',
          900: '#0b0b12',
          800: '#12121c',
          700: '#191926',
          600: '#232333',
        },
        // Brand accents (rose primary, violet secondary) — match seeded art
        brand: {
          DEFAULT: '#e11d48',
          light: '#fb3d68',
          dark: '#be123c',
        },
        accent: {
          DEFAULT: '#8b5cf6',
          light: '#a78bfa',
        },
      },
      boxShadow: {
        card: '0 10px 40px -12px rgba(0,0,0,0.8)',
        glow: '0 0 40px -8px rgba(225,29,72,0.45)',
      },
    },
  },
  plugins: [],
}
