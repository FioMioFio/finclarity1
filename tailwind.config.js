/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "outline-variant": "#464555",
        "surface-tint": "#c3c0ff",
        "on-background": "#e5e2e1",
        "primary-container": "#4f46e5",
        "primary": "#c3c0ff",
        "on-surface-variant": "#c7c4d8",
        "surface-container-low": "#1c1b1b",
        "inverse-on-surface": "#313030",
        "surface-dim": "#131313",
        "secondary": "#bdc2ff",
        "on-surface": "#e5e2e1",
        "tertiary": "#4edea3",
        "surface-variant": "#353534",
        "surface-container-highest": "#353534",
        "background": "#131313",
        "secondary-container": "#2f3aa3",
        "on-primary-container": "#dad7ff",
        "surface": "#131313",
        "surface-container-high": "#2a2a2a",
        "outline": "#918fa1",
        "surface-container": "#201f1f",
        "error": "#ffb4ab",
        "surface-container-lowest": "#0e0e0e",
        // Добавь сюда остальные цвета из своего HTML, если я что-то пропустил
      },
      fontFamily: {
        "body-md": ["Inter", "sans-serif"],
        "headline-lg": ["Geist", "sans-serif"],
        "label-md": ["JetBrains Mono", "monospace"],
      }
    },
  },
  plugins: [],
}