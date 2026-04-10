/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        voyage: {
          bg: '#060e18',
          bg2: '#0b1828',
          bg3: '#0f2035',
          surface: '#102238',
          surface2: '#163049',
          gold: '#c9a84c',
          gold2: '#e8c97a',
          teal: '#1a9e8f',
          text: '#e8dfd0',
          textDim: '#8a9bb0',
          border: 'rgba(201,168,76,0.2)',
        },
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        xl2: '16px',
      },
      boxShadow: {
        glowGold: '0 8px 24px rgba(201,168,76,0.3)',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        fadeUp: 'fadeUp 0.4s ease both',
        spinSlow: 'spinSlow 1s linear infinite',
      },
    },
  },
  plugins: [],
}

