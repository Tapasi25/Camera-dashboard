/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg:     "#0B0E1A",
          nav:    "#0F1320",
          card:   "#141828",
          hover:  "#1A2035",
          border: "#1E2640",
        },
      },
      keyframes: {
        "scan-line": {
          "0%":   { top: "0%" },
          "50%":  { top: "calc(100% - 2px)" },
          "100%": { top: "0%" },
        },
      },
      animation: {
        "scan-line": "scan-line 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],

  fontFamily: {
    sans: ["Satoshi", "sans-serif"],
  },
};