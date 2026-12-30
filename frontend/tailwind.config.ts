import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: color("background"),
        foreground: color("foreground"),
        card: color("card"),
        muted: {
          DEFAULT: color("muted"),
          foreground: color("muted-foreground"),
        },
        border: color("border"),
        primary: {
          DEFAULT: color("primary"),
          foreground: color("primary-foreground"),
        },
        highlight: color("highlight"),
        destructive: color("destructive"),
        team: { blue: color("team-blue"), red: color("team-red") },
        arena: color("arena"),
      },
      fontFamily: {
        sans: ['"Figtree Variable"', "system-ui", "sans-serif"],
        display: ['"Lilita One"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel:
          "0 1px 0 hsl(0 0% 100% / var(--sheen)) inset, 0 20px 40px -24px hsl(var(--shadow) / 0.55)",
      },
    },
  },
  plugins: [animate],
};

export default config;
