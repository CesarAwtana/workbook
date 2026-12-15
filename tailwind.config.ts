import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1b1a17", soft: "#4a4740", mute: "#6b675e" },
        paper: { DEFAULT: "#faf8f3", deep: "#f1ede3", line: "#ddd7c9" },
        accent: { DEFAULT: "#b4441f", dark: "#8f3416", soft: "#f6e4db" },
        ok: { DEFAULT: "#2f6b45", soft: "#e2efe6" },
        warn: { DEFAULT: "#8a5a00", soft: "#f8ecd2" },
      },
      fontFamily: {
        serif: ['"Source Serif 4"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      maxWidth: { prose: "42rem" },
    },
  },
  plugins: [typography],
} satisfies Config;
