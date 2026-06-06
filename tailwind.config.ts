import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base surfaces
        bg: "#0e0e1a",
        surface: "#16162a",
        surface2: "#1e1e35",
        border: "#1e1e35",
        // Text
        text: "#f1f0ff",
        muted: "#6b6b8a",
        // Brand
        violet: {
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
        },
        // Semantic
        green: "#10b981",
        red: "#ef4444",
        gold: "#c9a84c",
      },
      borderRadius: {
        lg: "12px",
        xl: "16px",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
