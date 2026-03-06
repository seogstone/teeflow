import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fairway: {
          50: '#edf3ef',
          100: '#d2e2d6',
          300: '#96b89f',
          500: '#4f7e5f',
          700: '#234333',
          900: '#13251d'
        },
        sand: {
          50: '#f9f4ea',
          100: '#f2e6cf',
          300: '#dfc79a',
          500: '#c7a667',
          700: '#8a6b3c'
        },
        charcoal: '#1d2221'
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem'
      },
      boxShadow: {
        soft: '0 10px 30px -15px rgba(19, 37, 29, 0.45)'
      }
    }
  },
  plugins: []
} satisfies Config;
