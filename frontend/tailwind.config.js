/** FarmTwin AI design tokens.
 * Palette: deep "loam" darks + a restrained sage green (crop/chlorophyll)
 * paired with a cyan "sensor" accent that stands for the digital-twin data
 * layer overlaid on the real farm. Avoids default cream/terracotta and
 * flat near-black/acid-green combos in favor of an earth+sensor duality.
 */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        loam: {
          950: '#0B120E',
          900: '#111A15',
          800: '#182420',
          700: '#22322B',
          600: '#324339',
        },
        parchment: {
          50: '#F6F6F1',
          100: '#EFEFE6',
          200: '#E2E3D6',
        },
        chloro: {
          400: '#7ED17E',
          500: '#5FBF60',
          600: '#469C4C',
        },
        sensor: {
          400: '#5FE0D8',
          500: '#3FD0C9',
          600: '#2AA9A3',
        },
        clay: {
          400: '#E8A33D',
          500: '#D98C2B',
        },
        alert: {
          400: '#EF6F63',
          500: '#E4574A',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        'soil-grad': 'linear-gradient(180deg, #0B120E 0%, #182420 60%, #22322B 100%)',
        'twin-grid': 'linear-gradient(90deg, rgba(63,208,201,0.06) 1px, transparent 1px), linear-gradient(180deg, rgba(63,208,201,0.06) 1px, transparent 1px)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,0.35)',
        glow: '0 0 24px rgba(63,208,201,0.25)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        blobDrift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(4%, -6%) scale(1.08)' },
          '66%': { transform: 'translate(-3%, 4%) scale(0.96)' },
        },
        logoPulse: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.06)' },
        },
      },
      animation: {
        scan: 'scan 4s linear infinite',
        floatSlow: 'floatSlow 6s ease-in-out infinite',
        blobDrift: 'blobDrift 14s ease-in-out infinite',
        logoPulse: 'logoPulse 3s ease-in-out infinite',
      },
      backgroundSize: {
        'grid-24': '24px 24px',
      },
    },
  },
  plugins: [],
}
