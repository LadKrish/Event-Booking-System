/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "var(--color-cream)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        vermilion: "var(--color-vermilion)",
        orange: "var(--color-orange)",
        pink: "var(--color-pink)",
        blue: "var(--color-blue)",
        olive: "var(--color-olive)",
      },
      fontFamily: {
        sans: ["Archivo", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
