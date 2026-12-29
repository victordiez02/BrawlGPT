export interface GameMode {
  name: string;
  es: string;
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
   * hidden: fuera de la rotación competitiva.
   */
  status: "ready" | "locked" | "hidden";
  mode: GameMode;
}

const wiki = (path: string) =>
  `https://static.wikia.nocookie.net/brawlstars/images/${path}`;

const MODES: (GameMode & { maps: Omit<GameMap, "mode">[] })[] = [
  {
    name: "Gem Grab",
    es: "Atrapagemas",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000000.png",
    banner: "/resources/banners/GGBanner.webp",
    maps: [
      {
        name: "Double Swoosh",
        es: "Brrrum Brrrum",
        image: wiki("3/3e/Double_Swoosh-Map.png"),
        status: "ready",
      },
      {
        name: "Gem Fort",
        es: "Fuerte de gemas",
        image: wiki("9/95/Gem_Fort-Map.png"),
        status: "hidden",
      },
      {
        name: "Hard Rock Mine",
        es: "Mina Rocosa",
        image: wiki("b/bf/Hard_Rock_Mine-Map.png"),
        status: "ready",
      },
      {
        name: "Undermine",
        es: "Cueva subterránea",
        image: wiki("2/2b/Undermine-Map.png"),
        status: "ready",
      },
      {
        name: "Last Stop",
        es: "Última parada",
        image: wiki("e/ea/Last_Stop-Map.png"),
        status: "hidden",
      },
      {
        name: "Crystal Arcade",
        es: "Arcade de cristal",
        image: wiki("0/06/Crystal_Arcade-Map.png"),
        status: "hidden",
      },
    ],
  },
  {
    name: "Brawl Ball",
    es: "Balón Brawl",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000005.png",
    banner: "/resources/banners/BBBanner.webp",
    maps: [
      {
        name: "Sneaky Fields",
        es: "Campos furtivos",
        image: wiki("1/10/Sneaky_Fields-Map.png"),
        status: "ready",
      },
      {
        name: "Center Stage",
        es: "Palco central",
        image: wiki("8/82/Center_Stage-Map.png"),
        status: "ready",
      },
      {
        name: "Pinball Dreams",
        es: "Pinball",
        image: wiki("e/e9/Pinball_Dreams-Map.png"),
        status: "ready",
      },
      {
        name: "Triple Dribble",
        es: "Triple drible",
        image: wiki("e/e9/Triple_Dribble-Map.png"),
        status: "hidden",
      },
    ],
  },
  {
    name: "Bounty",
    es: "Caza Estelar",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000003.png",
    banner: wiki("9/9e/Canyon-Environment.png"),
    maps: [
      {
        name: "Layer Cake",
        es: "Crimen Organizado",
        image: wiki("a/af/Layer_Cake-Map.png"),
        status: "hidden",
      },
      {
        name: "Hideout",
        es: "Escondite",
        image: wiki("9/9d/Hideout-Map.png"),
        status: "hidden",
      },
      {
        name: "Dry Season",
        es: "Sequía Sanguinaria",
        image: wiki("3/3c/Dry_Season-Map.png"),
        status: "hidden",
      },
      {
        name: "Shooting Star",
        es: "Tiroteo Estelar",
        image: wiki("5/51/Shooting_Star-Map.png"),
        status: "hidden",
      },
    ],
  },
  {
    name: "Brawl Hockey",
    es: "Hockey Brawl",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000045.png",
    banner: wiki("7/78/Ice_Rink-Environment.png"),
    maps: [
      {
        name: "Cool Box",
        es: "Caja Confidencial",
        image: wiki("5/5f/Cool_Box-Map.png"),
        status: "locked",
      },
      {
        name: "Super Center",
        es: "Centro Congelado",
        image: wiki("2/21/Super_Center-Map.png"),
        status: "locked",
      },
      {
        name: "Sendero Starr",
        es: "Sendero Starr",
        image: wiki("c/cb/Starr_Garden-Map.png"),
        status: "locked",
      },
      {
        name: "Below Zero",
        es: "Temperatura Tumultuosa",
        image: wiki("d/d6/Below_Zero-Map.png"),
        status: "locked",
      },
    ],
  },
  {
    name: "Knockout",
    es: "Noqueo",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000020.png",
    banner: "https://cdn-fankit.brawlify.com/banner_map_23.png",
    maps: [
      {
        name: "Out in the Open",
        es: "A la intemperie",
        image: wiki("8/8c/Out_in_the_Open-Map.png"),
        status: "locked",
      },
      {
        name: "Flaring Phoenix",
        es: "Fénix en llamas",
        image: wiki("c/cf/Flaring_Phoenix-Map.png"),
        status: "locked",
      },
      {
        name: "New Horizons",
        es: "Nuevos horizontes",
        image: wiki("5/5d/New_Horizons-Map.png"),
        status: "locked",
      },
      {
        name: "Belle's Rock",
        es: "Roca de Belle",
        image: wiki("b/b5/Belle%27s_Rock-Map.png"),
        status: "locked",
      },
    ],
  },
  {
    name: "Hot Zone",
    es: "Zona Restringida",
    icon: "https://cdn.brawlify.com/game-modes/regular/48000017.png",
    banner: wiki("1/1c/Skatepark-Environment.png"),
    maps: [
      {
        name: "Ring of Fire",
        es: "Pista ardiente",
        image: wiki("7/7a/Ring_of_Fire-Map.png"),
        status: "hidden",
      },
      {
        name: "Open Business",
        es: "Campo Abierto",
        image: wiki("2/22/Open_Business-Map.png"),
        status: "ready",
      },
      {
        name: "Dueling Beetles",
        es: "Duelo de Escarabajos",
        image: wiki("5/51/Dueling_Beetles-Map.png"),
        status: "ready",
      },
      {
        name: "Parallel Plays",
        es: "Estrategias Paralelas",
        image: "https://media.brawltime.ninja/maps/15000293.webp",
        status: "ready",
      },
    ],
  },
];

export const allGameMaps: GameMap[] = MODES.flatMap(({ maps, ...mode }) =>
  maps.map((map) => ({ ...map, mode })),
);

/** Mapas que se enseñan en la app. */
export const gameMaps = allGameMaps.filter((map) => map.status !== "hidden");

/** Modos con algún mapa visible. */
export const gameModes = [...new Set(gameMaps.map((map) => map.mode))];

/** Nombre de un mapa o de un modo en el idioma activo. */
export const localName = (
  item: { name: string; es: string },
  language: string,
): string => (language === "es" ? item.es : item.name);
