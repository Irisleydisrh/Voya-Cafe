/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        beige: {
          50:  "#faf8f4",
          100: "#f5f0e8",
          200: "#ede3d1",
          300: "#dfd0b8",
          400: "#ceba9e",
          500: "#bda385",
          DEFAULT: "#e8dcc8",
        },
        brown: {
          50:  "#fdf8f4",
          100: "#f9eedf",
          200: "#f0d9b8",
          300: "#e4be8a",
          400: "#d4a057",
          500: "#c4893a",
          600: "#a96e2a",
          700: "#8b5523",
          800: "#6b3f1e",
          900: "#4d2d16",
          DEFAULT: "#8B5523",
        },
        voya: {
          green:  "#5a7a3a",
          "green-light": "#7a9e52",
          "green-dark":  "#3d5428",
          beige:  "#e8dcc8",
          brown:  "#8B5523",
          "brown-dark": "#5c3516",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "serif"],
        sans:  ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
