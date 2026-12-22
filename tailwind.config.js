/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // jednotné zaoblenie kariet a tlačidiel (rounded-sm je v celej appke)
      borderRadius: { sm: '0.625rem' },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        serif:   ['"Crimson Pro"', 'Georgia', 'serif'],
        sans:    ['"Bebas Neue"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
