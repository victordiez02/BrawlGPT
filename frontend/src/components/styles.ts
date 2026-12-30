import type { Rarity } from "@/lib/brawlers";

// Clases literales, para que Tailwind las encuentre.
export const teamStyles = {
  blue: {
    background: "bg-team-blue",
    ring: "ring-team-blue",
    slot: "bg-team-blue/40",
  },
  red: {
    background: "bg-team-red",
    ring: "ring-team-red",
    slot: "bg-team-red/40",
  },
};

/** Forma de las casillas del draft, llenas o vacías. */
export const tileShape = "aspect-[6/5] short:aspect-[3/2]";

/** Colores de cada rareza en el juego. */
export const rarityColor: Record<Rarity, string> = {
  Common: "bg-[#94d7f4]",
  Rare: "bg-[#2edd1c]",
  "Super Rare": "bg-[#0087fa]",
  Epic: "bg-[#b116ed]",
  Mythic: "bg-[#d6001a]",
  Legendary: "bg-[#ffd000]",
};
