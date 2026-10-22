/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,ts,jsx,tsx,md,mdx}"],
  theme: {
    extend: {
      colors: {
        // Apple system palette
        "apple-black": "#000000",
        "apple-dark": "#1c1c1e",
        "apple-card": "#141416",
        "apple-blue": "#2997ff",
        "apple-purple": "#bf5af2",
        "apple-gray": "#86868b",
        "apple-green": "#34c759",
        "apple-light": "#f5f5f7",
        "apple-orange": "#ff9500",
        "apple-pink": "#ff2d55",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "system-ui",
          "SF Pro Display",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        hand: ["Caveat", "cursive"],
      },
      // Only opacity is animated: compositor-driven, no per-frame main-thread work.
      keyframes: {
        ledBlink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
      },
      animation: {
        ledBlink: "ledBlink 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
