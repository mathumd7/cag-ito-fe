/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#e879f9',
          400: '#c026d3',
          500: '#a21caf',
          600: '#701a75', // Rich Royal Plum
          700: '#530b59',
          800: '#38043d',
          900: '#24062f', // Signature Changi Deep Plum
          950: '#17021f',
        },
        changi: {
          plum: '#24062f',
          plumDark: '#1b0324',
          plumLight: '#3f124f',
          orange: '#ea580c',
          amber: '#f59e0b',
          yellow: '#facc15',
          rose: '#e11d48',
          purple: '#86198f',
        },
        sidebar: {
          bg: '#1e0427',
          hover: 'rgba(255, 255, 255, 0.08)',
          active: 'rgba(255, 255, 255, 0.14)',
          border: '#330a3f',
          text: '#cbb2d7',
          textActive: '#ffffff',
          indicator: '#ea580c',
        },
        warm: {
          50: '#fdfcf9',
          100: '#fbf9f4',
          200: '#f5f0e6',
          300: '#eaddcc',
          border: '#e8e2d5',
        }
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Montserrat', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'card': 'var(--shadow-card)',
        'modal': 'var(--shadow-modal)',
        'changi': '0 10px 25px -5px rgba(112, 26, 117, 0.3)',
      }
    },
  },
  plugins: [],
}
