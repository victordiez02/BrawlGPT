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
