/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        pageTop: "#6B4FA8",
        pageMid: "#2A2F7A",
        pageBottom: "#0B1030",
        panel: "#0A0F2C",
        lime: "#C6F000",
        violet: "#7C3AED",
        magenta: "#EC4899",
        cyan: "#22D3EE",
        muted: "#7F8AB0",
      },
      borderRadius: { app: "40px", panel: "24px" },
    },
  },
  plugins: [],
};
