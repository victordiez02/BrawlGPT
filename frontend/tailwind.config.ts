import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        // Portátiles bajos: el draft se aprieta para que quepa entero.
        short: { raw: "(min-width: 1024px) and (max-height: 760px)" },
      },
      colors: {
        background: color("background"),
        foreground: color("foreground"),
        card: color("card"),
        muted: {
          DEFAULT: color("muted"),
          foreground: color("muted-foreground"),
        },
        ink: color("ink"),
        steel: color("steel"),
        primary: color("primary"),
        ai: color("ai"),
        destructive: color("destructive"),
        team: { blue: color("team-blue"), red: color("team-red") },
      },
      fontFamily: {
        sans: ['"Lilita One"', "system-ui", "sans-serif"],
      },
      keyframes: {
        // Tira de 9 retratos (el último repite el primero) que gira sin fin.
        reel: { to: { transform: "translateY(-800%)" } },
        // Corriente que recorre los circuitos de la calavera.
        spark: { to: { strokeDashoffset: "-100" } },
        // Parpadeo de la calavera cuando no está pensando.
        blink: {
          "0%, 92%, 100%": { transform: "scaleY(1)" },
          "95%": { transform: "scaleY(0.1)" },
        },
        // Resplandor suave de la IA en reposo.
        halo: {
          "0%, 100%": { opacity: "0.15" },
          "50%": { opacity: "0.4" },
        },
        breathe: { "50%": { transform: "scale(1.012, 0.985)" } },
        consider: {
          "0%, 18%, 100%": { opacity: "0" },
          "6%": { opacity: "1" },
        },
      },
      animation: {
        reel: "reel 1.1s linear infinite",
        spark: "spark 1s linear infinite",
        blink: "blink 4.5s ease-in-out infinite",
        halo: "halo 4s ease-in-out infinite",
        breathe: "breathe 2.6s ease-in-out infinite",
        consider: "consider 1.6s linear infinite",
      },
    },
  },
  plugins: [animate],
};

export default config;
