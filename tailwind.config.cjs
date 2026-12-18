/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme")
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
  darkMode: "class", // allows toggling dark mode manually
  theme: {
    extend: {
      fontFamily: {
        sans: ["Roboto", "sans-serif", ...defaultTheme.fontFamily.sans],
        display: ["Rajdhani", "Roboto", "sans-serif"],
      },
      // P3R: hard, cut corners instead of Fuwari's soft ones
      borderRadius: {
        md: "2px",
        lg: "3px",
        xl: "4px",
        "2xl": "4px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
