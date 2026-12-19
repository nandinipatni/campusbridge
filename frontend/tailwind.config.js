/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        indigo: { DEFAULT: "#6366f1", dark: "#4f46e5" },
        emerald: { DEFAULT: "#10b981" },
        slate: {
          850: "#172033",
          950: "#0f172a",
        },
      },
      fontFamily: {
        syne: ["Syne", "sans-serif"],
        sans: ["DM Sans", "sans-serif"],
      },
      backdropBlur: { xs: "2px" },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-glow": "pulseGlow 2s infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(20px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        pulseGlow: { "0%, 100%": { boxShadow: "0 0 15px rgba(99,102,241,0.3)" }, "50%": { boxShadow: "0 0 30px rgba(99,102,241,0.6)" } },
      },
    },
  },
  plugins: [],
};
