/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Dark charcoal base
        ink: {
          950: '#0a0a0b',
          900: '#0f0f11',
          850: '#141417',
          800: '#1a1a1f',
          750: '#202028',
          700: '#26262f',
          600: '#33333f',
          500: '#4a4a58',
          400: '#6b6b7b',
          300: '#9a9aab',
          200: '#c7c7d1',
          100: '#e8e8ee',
        },
        // Subtle green accent
        accent: {
          50:  '#eafff2',
          100: '#c9ffe0',
          200: '#93ffc2',
          300: '#54f79e',
          400: '#22e07d',
          500: '#0ec46a',
          600: '#05a157',
          700: '#067f48',
          800: '#09643c',
          900: '#0a5233',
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
        glow: '0 0 0 1px rgba(14,196,106,0.25), 0 8px 24px -8px rgba(14,196,106,0.35)',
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