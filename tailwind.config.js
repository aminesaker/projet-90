/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0b0f14",
        panel: "#121821",
        panel2: "#1a2230",
        line: "#26303f",
        brand: "#22d3a6",
        brand2: "#0ea5e9",
        prot: "#f97316",
        gluc: "#38bdf8",
        lip: "#facc15",
        danger: "#ef4444",
      },
    },
  },
  plugins: [],
};
