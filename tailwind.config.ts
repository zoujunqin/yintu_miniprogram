import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  corePlugins: {
    preflight: false
  },
  theme: {
    extend: {
      colors: {
        moss: {
          50: '#f8f2e8',
          100: '#e7ecd8',
          500: '#7a8f58',
          700: '#4d5c39',
          900: '#28311f'
        },
        oat: '#b7a27b'
      },
      boxShadow: {
        meadow: '0 22px 54px rgba(75, 90, 57, 0.12)'
      },
      borderRadius: {
        meadow: '36px'
      }
    }
  },
  plugins: []
} satisfies Config
