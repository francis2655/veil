import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core background & surface
        bg: "#0A0A0A",
        surface: "#111111",
        "surface-raised": "#1A1A1A",
        border: "#2A2A2A",
        "border-subtle": "#1E1E1E",

        // Text colors
        "text-primary": "#F5F5F5",
        "text-secondary": "#A0A0A0",
        "text-tertiary": "#606060",
        "text-inverse": "#0A0A0A",

        // Accent
        accent: "#7C5CFC",
        "accent-hover": "#9070FF",
        "accent-subtle": "rgba(124, 92, 252, 0.1)",

        // Semantic
        positive: "#22C55E",
        negative: "#EF4444",
        warning: "#F59E0B",
        locked: "#404040",
        "locked-bg": "#1C1C1C",

        // Trust tiers
        "trust-trusted": "#22C55E",
        "trust-reliable": "#3B82F6",
        "trust-neutral": "#A0A0A0",
        "trust-caution": "#F59E0B",
        "trust-new": "#606060",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "Courier New", "monospace"],
      },
      fontSize: {
        xs: ["11px", "14px"],
        sm: ["13px", "16px"],
        base: ["15px", "20px"],
        lg: ["17px", "24px"],
        xl: ["20px", "28px"],
        "2xl": ["24px", "32px"],
        "3xl": ["30px", "36px"],
      },
      spacing: {
        1: "4px",
        2: "8px",
        3: "12px",
        4: "16px",
        6: "24px",
        8: "32px",
        12: "48px",
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "14px",
        xl: "20px",
        full: "9999px",
      },
    },
  },
  plugins: [],
};

export default config;
