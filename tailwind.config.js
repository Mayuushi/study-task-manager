/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Spotify-inspired color palette
      colors: {
        spotify: {
          black: '#000000',
          darkgray: '#121212',
          gray: '#181818',
          lightgray: '#282828',
          green: '#1DB954',
          lightgreen: '#1ED760',
          white: '#FFFFFF',
          offwhite: '#B3B3B3',
        },
      },
    },
  },
  plugins: [],
}
