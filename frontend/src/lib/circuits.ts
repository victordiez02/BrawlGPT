/*
 * Los dibujos de las líneas de la IA, que pinta components/Circuit.tsx. Cada
 * cable acaba en el centro de su nodo.
 */

export interface Trace {
  wire: string;
  node?: readonly [number, number];
  /** Segundos de adelanto de su corriente, para que no vayan todas a una. */
  delay?: number;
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

/*
 * Los circuitos largos se dibujan a la medida del hueco que ocupan
 * (components/CircuitField.tsx).
 */

/** La cabecera: una pista sale del logo y otra de los botones, y se cruzan. */
export const headerTraces = (width: number, height: number): Trace[] => {
  if (width < 160) return [];
  const [high, low] = [height * 0.34, height * 0.66];
  const step = low - high;
  return [
    {
      wire: `M0 ${low}H${width * 0.2}l${step} ${-step}H${width * 0.58}`,
      node: [width * 0.58, high],
    },
    {
      wire: `M${width} ${high}H${width * 0.8}l${-step} ${step}H${width * 0.42}`,
      node: [width * 0.42, low],
      delay: 2.5,
    },
  ];
};

/**
 * La raya que separa los equipos, de pie o tumbada (en móvil): la corriente va
 * desde las puntas hacia el centro.
 */
export const dividerTraces = (width: number, height: number): Trace[] => {
  const [x, y] = [width / 2, height / 2];
  return width > height
    ? [{ wire: `M0 ${y}H${x}` }, { wire: `M${width} ${y}H${x}` }]
    : [{ wire: `M${x} 0V${y}` }, { wire: `M${x} ${height}V${y}` }];
};

/** Cables que enchufan la calavera a los dos lados de su panel. */
export const plugTraces = (width: number, height: number): Trace[] => {
  if (width < 240) return [];
  const [x, y] = [width / 2, height / 2];
  // Acaban por debajo del medallón, que los tapa.
  const end = 30;
  return [
    { wire: `M0 ${y - 30}H${x - 96}l16 16H${x - end}` },
    { wire: `M0 ${y + 30}H${x - 82}l16 -16H${x - end}`, delay: 2 },
    { wire: `M${width} ${y - 30}H${x + 82}l-16 16H${x + end}`, delay: 3 },
    { wire: `M${width} ${y + 30}H${x + 96}l-16 -16H${x + end}`, delay: 1 },
  ];
};

/**
 * Las pistas de dentro del botón de la IA: dos entran por cada lado y acaban
 * junto al texto, como las de la frente de la calavera.
 */
export const buttonTraces = (width: number, height: number): Trace[] => {
  // En los botones estrechos no caben sin pisar el texto.
  if (width < 300) return [];
  const [high, low] = [height * 0.3, height * 0.7];
  const bend = height * 0.14;
  /** Lo que se meten desde el borde: la de arriba, un poco más. */
  const [long, short] = [Math.min(width * 0.16, 64), width * 0.11];
  const side = (edge: number, inward: 1 | -1, delay: number): Trace[] =>
    [
      { y: high, turn: bend, length: long },
      { y: low, turn: -bend, length: short },
    ].map(({ y, turn, length }, i) => {
      const corner = edge + inward * length * 0.45;
      const end = edge + inward * length;
      return {
        wire: `M${edge} ${y}H${corner}l${inward * bend} ${turn}H${end}`,
        node: [end, y + turn],
        delay: delay + i * 2,
      };
    });
  return [...side(0, 1, 0), ...side(width, -1, 1)];
};

/** El cable que une los turnos del draft, de izquierda a derecha. */
export const trackTraces = (width: number, height: number): Trace[] => [
  { wire: `M0 ${height / 2}H${width}` },
];
