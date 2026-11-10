/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // FIXED: Darker, less saturated navy tones to match your premium dark theme
        ink: {
          950: '#03040a', // Main background (Almost black)
          900: '#080b14', // Cards, Sidebar
          850: '#0d1120', // Hover states
          800: '#13182b', // Borders, Inputs
          750: '#1a2035', 
          700: '#222945', 
          600: '#303a5c', 
          500: '#4b577d', 
          400: '#6c7ca3', 
          300: '#94a3c4', 
          200: '#cbd4e6', 
          100: '#eef1f8', 
        },
        // Cyan accent remains exactly the same
        accent: {
          50:  '#e6faff',
          100: '#ccf5ff',
          200: '#99ebff',
          300: '#66e0ff',
          400: '#33d6ff',
          500: '#00D4FF', 
          600: '#00aacc',
          700: '#008099',
          800: '#005566',
          900: '#002b33',
        },
        danger: {
          400: '#ff6b6b',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        'card-hover': '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 16px 40px -16px rgba(0,0,0,0.7)',
        glow: '0 0 0 1px rgba(0,212,255,0.25), 0 8px 24px -8px rgba(0,212,255,0.35)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
}