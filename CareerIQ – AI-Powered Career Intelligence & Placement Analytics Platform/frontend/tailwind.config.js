/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07111f',
          900: '#0b172a',
          800: '#12213a',
        },
        accent: {
          50: '#ecfffb',
          100: '#d7fff5',
          400: '#3fd9c1',
          500: '#22b8a2',
          600: '#189481',
        },
        ember: {
          400: '#ff8c57',
          500: '#ff6b35',
        },
      },
      boxShadow: {
        glow: '0 20px 60px rgba(34, 184, 162, 0.18)',
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(circle at top, rgba(34,184,162,0.24), transparent 40%), radial-gradient(circle at right, rgba(255,107,53,0.18), transparent 32%), linear-gradient(135deg, #07111f 0%, #0b172a 60%, #12213a 100%)',
      },
    },
  },
  plugins: [],
};
