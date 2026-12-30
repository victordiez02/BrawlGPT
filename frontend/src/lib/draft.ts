import type { Brawler } from "./brawlers";

export const TEAMS = ["blue", "red"] as const;
export type Team = (typeof TEAMS)[number];

/** Los 6 picks en orden cronológico; `null` si aún no se ha hecho. */
export type Picks = readonly (Brawler | null)[];

export const EMPTY_PICKS: Picks = Array(6).fill(null);
export const MAX_BANS = 6;
/** El último pick no se elige a mano: es el que recomienda la IA. */
export const LAST_TURN = 5;

/** Turnos que se eligen en cada una de las 4 fases. */
export const PHASE_TURNS = [[0], [1, 2], [3, 4], [5]];

/** Turnos de un equipo: el que empieza elige 1º, 4º y 5º. */
export const getTeamTurns = (team: Team, firstPick: Team): number[] =>
  team === firstPick ? [0, 3, 4] : [1, 2, 5];

/** Turnos vacíos que tienen algún pick posterior. */
export const getSkippedTurns = (picks: Picks): number[] =>
  picks.flatMap((pick, turn) =>
    !pick && picks.slice(turn).some(Boolean) ? [turn] : [],
  );

/** Fase que empieza ahora (1-4), o 0 si no se puede pedir recomendación. */
export const getPhase = (picks: Picks): number =>
  getSkippedTurns(picks).length > 0
    ? 0
    : PHASE_TURNS.findIndex(([first]) => first === picks.indexOf(null)) + 1;

/**
 * Si en las posiciones de una fase hay algo que no encaja con ninguna de las
 * opciones recomendadas para ella. Con dos picks, mezclar dos opciones tampoco
 * vale.
 */
export const ignoresSuggestions = (
  picks: Picks,
  phase: number,
  options: Brawler[][],
): boolean => {
  const placed = PHASE_TURNS[phase - 1].flatMap((turn) => picks[turn] ?? []);
  return !options.some((option) =>
    placed.every((brawler) => option.includes(brawler)),
  );
};

/** Copia de los picks con `brawlers` colocados en `turns`. */
export const placePicks = (
  picks: Picks,
  turns: number[],
  brawlers: (Brawler | null)[],
): Picks =>
  picks.map((pick, turn) =>
    turns.includes(turn) ? (brawlers[turns.indexOf(turn)] ?? null) : pick,
  );
