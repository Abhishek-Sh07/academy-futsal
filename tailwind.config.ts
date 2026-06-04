import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        gravity: {
          black: "#050505",
          white: "#f7f4ee",
          muted: "#a7a29a",
          line: "rgba(247,244,238,0.16)"
        }
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "Neue Haas Grotesk Display",
          "Suisse Intl",
          "Helvetica Neue",
          "sans-serif"
        ],
        body: [
          "var(--font-body)",
          "Suisse Intl",
          "Avenir Next",
          "Helvetica Neue",
          "sans-serif"
        ]
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)"
      }
    }
  },
  plugins: []
};

export default config;
