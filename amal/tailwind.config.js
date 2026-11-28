/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#174C3C',
        secondary: '#34765C',
        accent: '#C4A76B',
        ivory: '#F7F8F4',
        ink: '#18251F',
        muted: '#68736C',
        borderSubtle: '#E2E7E0',
      },
    },
  },
  plugins: [],
};
