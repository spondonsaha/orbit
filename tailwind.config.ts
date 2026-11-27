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
        navy: "#082848",
        "navy-deep": "#051C33",
        gold: "#C4933F",
        "gold-deep": "#A4782C",
        cream: "#F5F3EE",
        white: "#FFFFFF",
        "body-gray": "#5B6573",
        divider: "#E3E0D8",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        eyebrow: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.05em" }],
        fluid: ["clamp(1rem, 0.9rem + 0.4vw, 1.125rem)", { lineHeight: "1.7" }],
        "h1-fluid": ["clamp(2.5rem, 1.8rem + 3.4vw, 4.5rem)", { lineHeight: "1.1" }],
        "h2-fluid": ["clamp(2rem, 1.6rem + 1.8vw, 3rem)", { lineHeight: "1.1" }],
        "h3-fluid": ["clamp(1.5rem, 1.25rem + 1.1vw, 2rem)", { lineHeight: "1.15" }],
      },
      maxWidth: {
        content: "1280px",
      },
      spacing: {
        section: "96px",
        "section-sm": "56px",
      },
      borderRadius: {
        card: "8px",
        button: "3px",
        image: "6px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
