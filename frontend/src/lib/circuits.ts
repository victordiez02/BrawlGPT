/*
 * Los dibujos de las líneas de la IA, que pinta components/Circuit.tsx. Cada
 * cable acaba en el centro de su nodo.
 */

export interface Trace {
  wire: string;
  node: readonly [number, number];
}

/** La frente de la calavera, en su viewBox de 100 × 100. */
export const SKULL_TRACES: Trace[] = [
  { wire: "M18 34H31L38 28H42.5", node: [42.5, 28] },
  { wire: "M82 34H69L62 28H57.5", node: [57.5, 28] },
  { wire: "M50 13V21", node: [50, 21] },
];

/** La B y la L del logo grande (public/logo-words.svg, 720 × 360). */
export const LOGO_TRACES: Trace[] = [
  { wire: "M58 156V116L49 107V84", node: [49, 82] },
  { wire: "M636.8 38.6V81.1L645.6 89.9V114", node: [645.6, 116.1] },
];

/** La B y la L del logo en línea (public/logo-line.svg, 536 × 96). */
export const LINE_LOGO_TRACES: Trace[] = [
  { wire: "M110 73V56L106 52V41", node: [106, 40] },
  { wire: "M350 27V44L354 48V61", node: [354, 62] },
];
