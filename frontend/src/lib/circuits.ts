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

/** Un dibujo suelto, para ponerlo en la página con su propio SVG. */
export interface CircuitDrawing {
  viewBox: string;
  /** Grosor del cable. */
  width: number;
  traces: Trace[];
}

/** Del título del panel de la IA a sus fases. */
export const TITLE_CIRCUIT: CircuitDrawing = {
  viewBox: "0 0 44 16",
  width: 5,
  traces: [{ wire: "M3 11H16L23 5H37", node: [39, 5] }],
};

/** Las dos esquinas de la casilla que rellena la IA. */
export const CORNER_TOP_CIRCUIT: CircuitDrawing = {
  viewBox: "0 0 40 32",
  width: 5,
  traces: [{ wire: "M0 9H12L21 18H28", node: [31, 18] }],
};
export const CORNER_BOTTOM_CIRCUIT: CircuitDrawing = {
  viewBox: "0 0 40 32",
  width: 5,
  traces: [{ wire: "M40 23H28L19 14H12", node: [9, 14] }],
};

/** De un paso de la portada al siguiente. */
export const STEP_CIRCUIT: CircuitDrawing = {
  viewBox: "0 0 32 24",
  width: 5,
  traces: [{ wire: "M3 17H10L19 7H24", node: [27, 7] }],
};
