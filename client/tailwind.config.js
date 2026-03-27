/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#edfafb',
          100: '#d1f2f5',
          200: '#a7e6ec',
          300: '#6dd4de',
          400: '#2db8c8',
          500: '#119cad',
          600: '#0d7f92',
          700: '#0a5f6e',  // primary
          800: '#0a4e5b',
          900: '#0a3d47',
          950: '#05222a',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0a3d47 0%, #0a5f6e 40%, #119cad 100%)',
        'card-gradient': 'linear-gradient(145deg, rgba(255,255,255,0.9), rgba(240,250,252,0.9))',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out both',
        'fade-in': 'fadeIn 0.5s ease-out both',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
