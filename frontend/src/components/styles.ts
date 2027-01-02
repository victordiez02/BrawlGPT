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
export const tileShape = "aspect-square";

/** Ancho máximo de una casilla y, al ser cuadrada, también su alto. */
// En escritorio sale del alto de la pantalla: así el draft no le quita sitio a
// la lista de brawlers.
export const slotWidth = "mx-auto w-full lg:max-w-[clamp(5rem,15dvh,9rem)]";

/** Colores de cada rareza en el juego. */
export const rarityColor: Record<Rarity, string> = {
  Common: "bg-[#94d7f4]",
  Rare: "bg-[#2edd1c]",
  "Super Rare": "bg-[#0087fa]",
  Epic: "bg-[#b116ed]",
  Mythic: "bg-[#d6001a]",
  Legendary: "bg-[#ffd000]",
  "Ultra Legendary": "bg-[#e1fb2a]",
};
