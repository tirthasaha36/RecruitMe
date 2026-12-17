/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: "#14242c",
        surface: "#1a323c",
        "surface-card": "#244855",
        "surface-hover": "#2f5867",
        palette: {
          petrol: "#244855",
          "petrol-dark": "#162b33",
          "petrol-light": "#356171",
          coral: "#E64833",
          "coral-hover": "#cf3b27",
          "coral-light": "#f06c5b",
          earth: "#874F41",
          sage: "#90AEAD",
          "sage-dark": "#719392",
          "sage-light": "#b2cbca",
          cream: "#FBE9D0",
          "cream-muted": "#ebd5b9",
        },
        primary: {
          DEFAULT: "#E64833",
          hover: "#cf3b27",
          light: "#f06c5b",
          dark: "#b8301e",
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glow-coral': '0 0 25px -5px rgba(230, 72, 51, 0.4)',
        'glow-teal': '0 0 25px -5px rgba(144, 174, 173, 0.4)',
        'glow-cream': '0 0 25px -5px rgba(251, 233, 208, 0.25)',
      }
    },
  },
  plugins: [],
}
