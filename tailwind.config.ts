import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1030",
        violetDeep: "#1A1050",
        violet: "#2A1B6B",
        lime: "#C8FF00",
        electric: "#7C3AED",
        magenta: "#EC4899",
        cyan: "#22D3EE",
        slate: "#94A3B8",
        glass: "rgba(255,255,255,0.04)",
      },
      borderRadius: {
        glass: "24px",
      },
      boxShadow: {
        glass: "0 20px 60px rgba(5, 8, 40, 0.35)",
        lime: "0 0 30px rgba(200,255,0,0.24)",
      },
      fontFamily: {
        display: ["var(--font-geist-sans)", "sans-serif"],
        body: ["var(--font-geist-sans)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
