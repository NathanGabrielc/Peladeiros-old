/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#050607",
        surface: "#111315",
        line: "#23262B",
        muted: "#9499A3",
        text: "#F4F7FA",
        brand: "#57F287",
      },
    },
  },
  plugins: [],
};
