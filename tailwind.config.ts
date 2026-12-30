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
        ink: "#171F48",
        crimson: {
          DEFAULT: "#2B306D",
          deep: "#191F50",
          light: "#424C8C",
        },
        ivory: "#F4F6FF",
        paper: "#FFFFFF",
        amber: {
          DEFAULT: "#FF9963",
          soft: "#FFEEE4",
        },
        line: "#E1E5F1",
      },
      fontFamily: {
        display: ["var(--font-open-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-open-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-open-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "22px",
        pill: "999px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,43,60,.04), 0 12px 32px -12px rgba(16,43,60,.14)",
        lift: "0 2px 4px rgba(16,43,60,.05), 0 24px 48px -14px rgba(16,43,60,.25)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        marquee: "marquee 44s linear infinite",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
