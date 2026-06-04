/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ios: {
          bg: "#F2F2F7",
          card: "#FFFFFF",
          blue: "#007AFF",
          red: "#FF3B30",
          green: "#34C759",
          orange: "#FF9500",
          gray: "#8E8E93",
          separator: "#C7C7CC",
        },
      },
    },
  },
  plugins: [],
};
