import type { TargetAndTransition } from "motion/react";

/*
 * Las posturas de la calavera. Un recorrido que se repite tiene que acabar donde
 * empieza, o al volver a empezar da un salto (lo comprueba skullPoses.test.ts).
 */

interface Pose {
  head?: TargetAndTransition;
  /** Las pupilas, que son las luces de los ojos. */
  eyes?: TargetAndTransition;
  /** Cuánto se inclinan las cejas: más es más enfado. */
  frown?: number;
  jaw?: TargetAndTransition;
}

const loop = (duration: number) => ({
  duration,
  repeat: Infinity,
  ease: "easeInOut" as const,
});

const POSES = {
  /** Flota y mira a los lados, parándose a cada uno. */
  idle: {
    head: {
      y: [0, -3, 0],
      rotate: [0, -2, 0, 2, 0],
      transition: loop(5),
    },
    eyes: { x: [0, 0, -4, -4, 0, 0, 4, 4, 0], transition: loop(7) },
    frown: -30,
  },
  /** Ya tiene los picks: contenta, mirando de vez en cuando hacia ellos. */
  found: {
    head: { y: [0, -3, 0], transition: loop(3.5) },
    eyes: { y: [0, 0, 4, 4, 0, 0], transition: loop(5) },
    frown: -45,
  },
  /** Han elegido una de sus opciones: salta de alegría. */
  happy: {
    head: {
      y: [0, -12, 0, -7, 0],
      rotate: [0, -10, 10, -4, 0],
      transition: { duration: 1, ease: "easeInOut" },
    },
    frown: -50,
    jaw: { y: 7 },
  },
  /** La han tocado: frunce el ceño, entorna los ojos y niega. */
  annoyed: {
    head: {
      x: [0, -2.5, 2.5, -1.5, 1.5, 0],
      transition: { duration: 0.5, ease: "easeInOut" },
    },
    eyes: { scaleY: 0.45 },
    frown: 22,
    jaw: { y: -1.5 },
  },
  /** No le han hecho caso: se enfada de verdad. */
  angry: {
    head: {
      x: [0, -7, 7, -6, 6, -3, 3, 0],
      transition: { duration: 0.8, ease: "easeInOut" },
    },
    eyes: { scaleY: 0.55 },
    frown: 30,
    jaw: { y: [0, 3, 0, 3, 0], transition: loop(0.4) },
  },
  /** Algo ha fallado: cabizbaja. */
  worried: {
    head: { y: 2, rotate: [4, 7, 4], transition: loop(4) },
    eyes: { y: 3 },
    frown: -55,
    jaw: { y: 3 },
  },
  /** Lee de lado a lado, bajando de línea y volviendo arriba. */
  read: {
    head: { rotate: [0, -3, 0, 3, 0], transition: loop(1.6) },
    eyes: {
      x: [-6, 6, -6, 6, -6],
      y: [-3, -3, 3, 3, -3],
      transition: loop(1.8),
    },
    frown: -20,
  },
  /** Niega con la cabeza. */
  reject: {
    head: { x: [0, -8, 8, -8, 0], transition: loop(0.8) },
    frown: 12,
  },
  /** Se agacha y acecha. */
  hunt: {
    head: { rotate: -8, y: [3, 6, 3], transition: loop(0.9) },
    eyes: { x: [-6, -3, -6], y: 3, scale: 0.8, transition: loop(0.9) },
    frown: 18,
  },
  /** Asiente. */
  match: {
    head: { y: [0, 6, 0, -3, 0], transition: loop(0.9) },
    eyes: { scale: 1.3 },
    frown: -45,
    jaw: { y: 4 },
  },
  /** Los ojos dan vueltas mientras masculla. */
  compare: {
    head: { rotate: [0, -2, 0, 2, 0], transition: loop(0.6) },
    eyes: {
      x: [0, 6, 0, -6, 0],
      y: [-5, 0, 5, 0, -5],
      transition: { ...loop(0.55), ease: "linear" },
    },
    jaw: { y: [0, 4, 0], transition: loop(0.3) },
  },
  /** Se le enciende la bombilla y se balancea mientras remata. */
  idea: {
    head: {
      y: [0, -4, 0, -4, 0],
      rotate: [0, 5, 0, -5, 0],
      transition: loop(2),
    },
    eyes: { y: -5, scale: 1.3 },
    frown: -55,
    jaw: { y: 5 },
  },
} satisfies Record<string, Pose>;

export type SkullMood = keyof typeof POSES;

/** Los estados en los que no está pensando. */
export const RESTING: SkullMood[] = [
  "idle",
  "found",
  "happy",
  "annoyed",
  "worried",
];

const REST = { x: 0, y: 0, rotate: 0, scale: 1, scaleY: 1 };

/** La postura completa, con lo que no mueve vuelto a su sitio. */
const complete = ({ head, eyes, jaw, frown = 0 }: Pose) => ({
  head: { ...REST, ...head } as TargetAndTransition,
  eyes: { ...REST, ...eyes } as TargetAndTransition,
  jaw: { ...REST, ...jaw } as TargetAndTransition,
  frown,
});

/** Siempre los mismos objetos: así un movimiento no se reinicia sin motivo. */
export const POSE = Object.fromEntries(
  Object.entries(POSES).map(([mood, pose]) => [mood, complete(pose)]),
) as Record<SkullMood, ReturnType<typeof complete>>;

/** Dónde empieza un movimiento: el primer valor de cada recorrido. */
export const startOf = (target: TargetAndTransition) =>
  Object.fromEntries(
    Object.entries(target)
      .filter(([key]) => key !== "transition")
      .map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  ) as TargetAndTransition;
