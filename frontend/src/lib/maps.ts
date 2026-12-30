export interface GameMode {
  name: string;
  es: string;
  /** Color del modo en los menús del juego. */
  color: string;
  icon: string;
  banner: string;
}

export interface GameMap {
  /** Lo identifica también en el backend (backend/data/meta). */
  name: string;
  es: string;
  image: string;
  /**
   * ready: tiene datos en el meta del backend (maps.yaml).
   * locked: se ve bloqueado, a falta de datos.
   */
  status: "ready" | "locked";
  mode: GameMode;
}

const wiki = (path: string) =>
  `https://static.wikia.nocookie.net/brawlstars/images/${path}`;

/** Los planos miden 1472×2240: se piden reducidos, que pesan la cuarta parte. */
const plan = (path: string) =>
  `${wiki(path)}/revision/latest/scale-to-width-down/600`;

const MODES: (GameMode & { maps: Omit<GameMap, "mode">[] })[] = [
  {
    name: "Gem Grab",
    es: "Atrapagemas",
    color: "#9b3df3",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000000.png",
    banner: "/resources/banners/GGBanner.webp",
    maps: [
      {
        name: "Double Swoosh",
        es: "Brrrum Brrrum",
        image: plan("3/3e/Double_Swoosh-Map.png"),
        status: "ready",
      },
      {
        name: "Hard Rock Mine",
        es: "Mina Rocosa",
        image: plan("b/bf/Hard_Rock_Mine-Map.png"),
        status: "ready",
      },
      {
        name: "Undermine",
        es: "Cueva subterránea",
        image: plan("2/2b/Undermine-Map.png"),
        status: "ready",
      },
    ],
  },
  {
    name: "Brawl Ball",
    es: "Balón Brawl",
    color: "#6d8df0",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000005.png",
    banner: "/resources/banners/BBBanner.webp",
    maps: [
      {
        name: "Sneaky Fields",
        es: "Campos furtivos",
        image: plan("1/10/Sneaky_Fields-Map.png"),
        status: "ready",
      },
      {
        name: "Center Stage",
        es: "Palco central",
        image: plan("8/82/Center_Stage-Map.png"),
        status: "ready",
      },
      {
        name: "Pinball Dreams",
        es: "Pinball",
        image: plan("e/e9/Pinball_Dreams-Map.png"),
        status: "ready",
      },
    ],
  },
  {
    name: "Brawl Hockey",
    es: "Hockey Brawl",
    color: "#1fa8f0",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000045.png",
    banner: wiki("7/78/Ice_Rink-Environment.png"),
    maps: [
      {
        name: "Cool Box",
        es: "Caja Confidencial",
        image: plan("5/5f/Cool_Box-Map.png"),
        status: "locked",
      },
      {
        name: "Super Center",
        es: "Centro Congelado",
        image: plan("2/21/Super_Center-Map.png"),
        status: "locked",
      },
      {
        name: "Sendero Starr",
        es: "Sendero Starr",
        image: plan("c/cb/Starr_Garden-Map.png"),
        status: "locked",
      },
      {
        name: "Below Zero",
        es: "Temperatura Tumultuosa",
        image: plan("d/d6/Below_Zero-Map.png"),
        status: "locked",
      },
    ],
  },
  {
    name: "Knockout",
    es: "Noqueo",
    color: "#f7831b",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000020.png",
    banner: wiki("0/09/Canyon-Environment.png"),
    maps: [
      {
        name: "Out in the Open",
        es: "A la intemperie",
        image: plan("8/8c/Out_in_the_Open-Map.png"),
        status: "locked",
      },
      {
        name: "Flaring Phoenix",
        es: "Fénix en llamas",
        image: plan("c/cf/Flaring_Phoenix-Map.png"),
        status: "locked",
      },
      {
        name: "New Horizons",
        es: "Nuevos horizontes",
        image: plan("5/5d/New_Horizons-Map.png"),
        status: "locked",
      },
      {
        name: "Belle's Rock",
        es: "Roca de Belle",
        image: plan("b/b5/Belle%27s_Rock-Map.png"),
        status: "locked",
      },
    ],
  },
  {
    name: "Hot Zone",
    es: "Zona Restringida",
    color: "#e33c50",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000017.png",
    banner: wiki("1/1c/Skatepark-Environment.png"),
    maps: [
      {
        name: "Open Business",
        es: "Campo Abierto",
        image: plan("2/22/Open_Business-Map.png"),
        status: "ready",
      },
      {
        name: "Dueling Beetles",
        es: "Duelo de Escarabajos",
        image: plan("5/51/Dueling_Beetles-Map.png"),
        status: "ready",
      },
      {
        name: "Parallel Plays",
        es: "Estrategias Paralelas",
        image: "https://brawltime.ninja/media/maps/15000293.webp",
        status: "ready",
      },
    ],
  },
];

export const gameModes: GameMode[] = MODES;

export const gameMaps: GameMap[] = MODES.flatMap((mode) =>
  mode.maps.map((map) => ({ ...map, mode })),
);

/** Nombre de un mapa o de un modo en el idioma activo. */
export const localName = (
  item: { name: string; es: string },
  language: string,
): string => (language === "es" ? item.es : item.name);
