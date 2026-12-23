import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        'ink-soft': 'rgb(var(--ink-soft) / <alpha-value>)',
        'ink-faint': 'rgb(var(--ink-faint) / <alpha-value>)',
        yellow: 'rgb(var(--yellow) / <alpha-value>)',
        orange: 'rgb(var(--orange) / <alpha-value>)',
        blue: 'rgb(var(--blue) / <alpha-value>)',
        mint: 'rgb(var(--mint) / <alpha-value>)',
        pink: 'rgb(var(--pink) / <alpha-value>)',
        line: 'rgb(var(--ink) / <alpha-value>)',
      },
      borderWidth: {
        3: '3px',
        5: '5px',
      },
      boxShadow: {
        'brutal-xs': '2px 2px 0 0 rgb(var(--ink))',
        'brutal-sm': '3px 3px 0 0 rgb(var(--ink))',
        brutal: '4px 4px 0 0 rgb(var(--ink))',
        'brutal-lg': '6px 6px 0 0 rgb(var(--ink))',
        'brutal-xl': '8px 8px 0 0 rgb(var(--ink))',
        'brutal-blue': '4px 4px 0 0 rgb(var(--blue))',
        'brutal-yellow': '4px 4px 0 0 rgb(var(--yellow))',
        none: 'none',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      keyframes: {
        'fade-rise': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-rise': 'fade-rise 180ms ease-out both',
        'pulse-ring': 'pulse-ring 1.2s ease-in-out infinite',
        'slide-in': 'slide-in 200ms ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
