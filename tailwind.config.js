/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        espresso: '#181412',
        walnut: '#221C18',
        mahogany: '#2A221D',
        bronze: '#3D322A',
        cream: '#F4EDE4',
        parchment: '#A89A8E',
        amberGold: '#D99B26',
        terracotta: '#C85A32',
        sage: '#7D8F69',
      },
    },
  },
  plugins: [],
};
