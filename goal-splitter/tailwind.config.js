/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
        colors: {
            "primary": "#F78D8D", // A cute, soft pink
            "primary-content": "#4D2626", // Darker text for primary
            "secondary": "#FFE4E4", // Light pink for cards
            "background-light": "#FFF7F7", // Very light pink background
            "background-dark": "#101e22",
            "text-light": "#333333", // Dark gray text
            "text-dark": "#f5f8f8",
            "card-light": "#ffffff",
            "card-dark": "#182c33",
            "border-light": "#FAD1D1", // Soft pink border
            "border-dark": "#2a4a55",
            "subtle-light": "#B49292", // Softer subtle text
            "subtle-dark": "#a1c1cc"
        },
        fontFamily: {
            "display": ["Noto Sans KR", "sans-serif"]
        },
        borderRadius: {
            "DEFAULT": "0.5rem",
            "lg": "0.75rem",
            "xl": "1rem",
            "2xl": "1.5rem",
            "full": "9999px"
        },
        boxShadow: {
            'cute': '0 4px 6px -1px rgba(247, 141, 141, 0.15), 0 2px 4px -2px rgba(247, 141, 141, 0.1)',
        }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
