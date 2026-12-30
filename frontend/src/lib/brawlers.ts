export const RARITIES = [
  "Common",
  "Rare",
  "Super Rare",
  "Epic",
  "Mythic",
  "Legendary",
] as const;
export type Rarity = (typeof RARITIES)[number];

export interface Brawler {
  /** Lo identifica también en el backend (backend/data/meta). */
  name: string;
  rarity: Rarity;
  /** Retrato. */
  image: string;
  /** Cuerpo entero, con el fondo transparente. */
  model: string;
}

// Número de cada brawler en el CDN de Brawlify: 5 → 16000005.png.
const ROSTER: Record<Rarity, Record<string, number>> = {
  Common: { Shelly: 0 },
  Rare: {
    Colt: 1,
    Bull: 2,
    Brock: 3,
    Barley: 6,
    Nita: 8,
    "El Primo": 10,
    Poco: 13,
    Rosa: 24,
  },
  "Super Rare": {
    Rico: 4,
    Jessie: 7,
    Dynamike: 9,
    Darryl: 18,
    Penny: 19,
    Tick: 22,
    Carl: 25,
    "8-Bit": 27,
    Jacky: 34,
    Gus: 61,
  },
  Epic: {
    Bo: 14,
    Piper: 15,
    Pam: 16,
    Frank: 20,
    Bibi: 26,
    Bea: 29,
    Emz: 30,
    Gale: 35,
    Nani: 36,
    Colette: 39,
    Edgar: 43,
    Stu: 45,
    Belle: 46,
    Grom: 48,
    Griff: 50,
    Ash: 51,
    Lola: 53,
    Bonnie: 58,
    Sam: 60,
    Mandy: 65,
    Maisie: 68,
    Hank: 69,
    Pearl: 72,
    "Larry & Lawrie": 77,
    Angelo: 79,
    Berry: 82,
    Shade: 86,
    Meeple: 89,
  },
  Mythic: {
    Mortis: 11,
    Tara: 17,
    Gene: 21,
    "Mr. P": 31,
    Max: 32,
    Sprout: 37,
    Lou: 41,
    Byron: 42,
    Ruffs: 44,
    Squeak: 47,
    Buzz: 49,
    Fang: 54,
    Eve: 56,
    Janet: 57,
    Otis: 59,
    Buster: 62,
    Gray: 64,
    "R-T": 66,
    Willow: 67,
    Doug: 71,
    Chuck: 73,
    Charlie: 74,
    Mico: 75,
    Melodie: 78,
    Lily: 81,
    Clancy: 83,
    Moe: 84,
    Juju: 87,
    Ollie: 90,
    Finx: 92,
  },
  Legendary: {
    Spike: 5,
    Crow: 12,
    Leon: 23,
    Sandy: 28,
    Surge: 38,
    Amber: 40,
    Meg: 52,
    Chester: 63,
    Cordelius: 70,
    Kit: 76,
    Draco: 80,
    Kenji: 85,
  },
};

const CDN = "https://cdn.brawlify.com/brawlers";

export const brawlers: Brawler[] = RARITIES.flatMap((rarity) =>
  Object.entries(ROSTER[rarity]).map(([name, number]) => ({
    name,
    rarity,
    image: `${CDN}/borderless/${16000000 + number}.png`,
    model: `${CDN}/model/${16000000 + number}.png`,
  })),
);

export const findBrawler = (name: string): Brawler | undefined =>
  brawlers.find((brawler) => brawler.name === name);

/** Brawlers cuyo nombre contiene el texto buscado. */
export const searchBrawlers = (term: string): Brawler[] =>
  brawlers.filter(({ name }) =>
    name.toLowerCase().includes(term.trim().toLowerCase()),
  );
