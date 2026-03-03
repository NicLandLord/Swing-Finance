/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        slate: "#162033",
        mist: "#d6e1f5",
        cyan: "#4ad8d1",
        gold: "#f8c35e",
        coral: "#ff7a6b",
        lime: "#9be15d"
      },
      boxShadow: {
        float: "0 24px 80px rgba(4, 12, 24, 0.35)"
      },
      fontFamily: {
        sans: ['"Segoe UI Variable Text"', '"Trebuchet MS"', "sans-serif"],
        mono: ['"Cascadia Code"', "Consolas", "monospace"]
      }
    }
  },
  plugins: []
};
