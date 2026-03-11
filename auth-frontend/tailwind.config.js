/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ColorHunt Theme: https://colorhunt.co/palette/13005a00337c1c82ad03c988
        'primary': {
          50: '#E6E0FF',
          100: '#CCC2FF',
          200: '#9984FF',
          300: '#6647FF',
          400: '#3309FF',
          500: '#13005A', // Primary dark
          600: '#0F0047',
          700: '#0B0035',
          800: '#070023',
          900: '#030012',
        },
        'ocean': {
          50: '#E6F2FF',
          100: '#CCE5FF',
          200: '#99CBFF',
          300: '#66B0FF',
          400: '#3396FF',
          500: '#00337C', // Secondary blue
          600: '#002963',
          700: '#001F4A',
          800: '#001431',
          900: '#000A19',
        },
        'cyan': {
          50: '#E6F9FF',
          100: '#CCF3FF',
          200: '#99E7FF',
          300: '#66DBFF',
          400: '#33CEFF',
          500: '#1C82AD', // Accent cyan
          600: '#16688A',
          700: '#114E68',
          800: '#0B3445',
          900: '#061A23',
        },
        'teal': {
          50: '#E6FFF9',
          100: '#CCFFF3',
          200: '#99FFE7',
          300: '#66FFDB',
          400: '#33FFCF',
          500: '#03C988', // Accent teal/green
          600: '#02A16D',
          700: '#027952',
          800: '#015037',
          900: '#01281B',
        },
      },
    },
  },
  plugins: [],
}
