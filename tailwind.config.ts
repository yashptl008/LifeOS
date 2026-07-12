import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // LifeOS Brand Colors
        brand: {
          50: "#fdf2f8",
          100: "#fce7f3",
          200: "#fbcfe8",
          300: "#f9a8d4",
          400: "#f472b6",
          500: "#e91e63",
          600: "#db2777",
          700: "#be185d",
          800: "#9d174d",
          900: "#831843",
        },
        // Dark mode backgrounds
        dark: {
          50: "#2a2a2a",
          100: "#242424",
          200: "#1e1e1e",
          300: "#1a1a1a",
          400: "#141414",
          500: "#0f0f0f",
        },
        // Surface colors
        surface: {
          DEFAULT: "#1e1e1e",
          hover: "#252525",
          border: "#2f2f2f",
          elevated: "#252525",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Outfit", "Inter", "sans-serif"],
      },
      backgroundImage: {
        "gradient-brand": "linear-gradient(135deg, #e91e63 0%, #9c27b0 100%)",
        "gradient-card": "linear-gradient(135deg, #1e1e1e 0%, #252525 100%)",
        "gradient-xp": "linear-gradient(90deg, #e91e63 0%, #f472b6 100%)",
      },
      animation: {
        "slide-in-right": "slideInRight 0.4s ease-out",
        "fade-in-up": "fadeInUp 0.3s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "level-up": "levelUp 0.6s ease-out",
        "xp-bar": "xpBar 0.8s ease-out",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        slideInRight: {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        fadeInUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px rgba(233, 30, 99, 0.3)" },
          "50%": { boxShadow: "0 0 20px rgba(233, 30, 99, 0.6)" },
        },
        levelUp: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.1)" },
          "100%": { transform: "scale(1)" },
        },
        xpBar: {
          "0%": { width: "0%" },
          "100%": { width: "var(--xp-width)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
