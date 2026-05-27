import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'spark-bg': '#0a0a0a',
        'spark-text': '#f0ece4',
        'spark-accent': '#f59e0b',
        'spark-dark-gray': '#1a1a1a',
        'spark-light-gray': '#2d2d2d',
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        mono: 'var(--font-mono)',
        serif: 'var(--font-serif)',
        code: 'var(--font-code)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(40px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.6s ease-in-out',
        'slide-up': 'slide-up 0.5s ease-out',
      },
      boxShadow: {
        'spark-glow': '0 0 30px rgba(245, 158, 11, 0.15)',
        'spark-glow-lg': '0 0 60px rgba(245, 158, 11, 0.25)',
      },
    },
  },
  plugins: [],
}

export default config
