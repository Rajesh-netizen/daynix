/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Map the CSS variables
        primary: "var(--primary)",
        "primary-contrast": "var(--primary-contrast)",
        background: "var(--background)",
        surface: "var(--surface)",
        text: "var(--text)",
        muted: "var(--muted)",
        border: "var(--border)",
        // Keep your custom brand colors if needed
        brand: {
          DEFAULT: "#ff4b72",
          light: "#ff6b8b",
          dark: "#b41e3c"
        }
      },
    },
  },
  plugins: [],
}