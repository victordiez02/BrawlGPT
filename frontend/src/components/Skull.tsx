import { motion, type TargetAndTransition } from "motion/react";
import { cn } from "@/lib/utils";

const INK = "hsl(var(--ink))";
const BONE = "hsl(var(--primary))";
/** Cables de la frente y el nodo en el que acaba cada uno. */
const CIRCUITS = [
  { wire: "M18 34H31L38 27H44", node: [44, 27] },
  { wire: "M82 34H69L62 27H56", node: [56, 27] },
  { wire: "M50 13V21", node: [50, 21] },
];
/** Destellos que saltan a su alrededor cuando se pone contenta. */
const STARS = [
  [2, 20],
  [98, 16],
  [103, 68],
  [-3, 72],
  [50, -5],
];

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
    head: { y: [0, -3, 0], rotate: [-2, 2, -2], transition: loop(4.5) },
    eyes: {
      x: [0, 0, -4, -4, 0, 0, 4, 4, 0],
      transition: loop(7),
    },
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
  /** Algo ha fallado: cabizbaja. */
  worried: {
    head: { y: 2, rotate: [4, 7, 4], transition: loop(4) },
    eyes: { y: 3 },
    frown: -55,
    jaw: { y: 3 },
  },
  /** Lee de lado a lado, bajando de línea. */
  read: {
    head: { rotate: [-3, 3, -3], transition: loop(1.2) },
    eyes: { x: [-6, 6, -6, 6], y: [-3, -3, 3, 3], transition: loop(1.2) },
    frown: -20,
  },
  /** Niega con la cabeza. */
  reject: {
    head: { x: [0, -8, 8, -8, 0], transition: loop(0.7) },
    frown: 12,
    jaw: { y: 0 },
  },
  /** Se agacha y acecha. */
  hunt: {
    head: { rotate: -8, y: [3, 6, 3], transition: loop(0.8) },
    eyes: { x: [-6, -3, -6], y: 3, scale: 0.8, transition: loop(0.8) },
    frown: 18,
  },
  /** Asiente. */
  match: {
    head: { y: [-3, 6, -3], transition: loop(0.6) },
    eyes: { scale: 1.3 },
    frown: -45,
    jaw: { y: 4 },
  },
  /** Los ojos dan vueltas mientras masculla. */
  compare: {
    head: { rotate: [-2, 2, -2], transition: loop(0.3) },
    eyes: {
      x: [0, 6, 0, -6, 0],
      y: [-5, 0, 5, 0, -5],
      transition: { ...loop(0.55), ease: "linear" },
    },
    jaw: { y: [0, 4, 0], transition: loop(0.3) },
  },
  /** Se le enciende la bombilla. */
  idea: {
    head: { y: [0, -7, 0], rotate: 5, transition: loop(0.75) },
    eyes: { y: -5, scale: 1.4 },
    frown: -55,
    jaw: { y: 6 },
  },
} satisfies Record<string, Pose>;

export type SkullMood = keyof typeof POSES;

/** Los estados en los que no está pensando. */
const RESTING: SkullMood[] = ["idle", "found", "worried"];

interface SkullProps {
  mood: SkullMood;
  className?: string;
}

/** La calavera del logo (public/favicon.svg), con vida. */
const Skull = ({ mood, className }: SkullProps) => {
  const { head = {}, eyes = {}, frown = 0, jaw = {} }: Pose = POSES[mood];
  const rest = { x: 0, y: 0, rotate: 0, scale: 1 };
  const isResting = RESTING.includes(mood);

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className={className}
      overflow="visible"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.g key={`head-${mood}`} animate={{ ...rest, ...head }}>
        <motion.g animate={{ ...rest, ...jaw }} stroke={INK}>
          <path
            d="M33 76H67V92A4 4 0 0 1 63 96H37A4 4 0 0 1 33 92Z"
            fill={BONE}
            strokeWidth={6}
          />
          <path d="M44.5 84V95M55.5 84V95" strokeWidth={4} />
        </motion.g>
        <path
          d="M34 80A13 13 0 0 1 14 66A16 16 0 0 1 10 42A16 16 0 0 1 24 20A17 17 0 0 1 50 10A17 17 0 0 1 76 20A16 16 0 0 1 90 42A16 16 0 0 1 86 66A13 13 0 0 1 66 80Z"
          fill={BONE}
          stroke={INK}
          strokeWidth={6}
        />

        {/* Un hilo de luz dentro de cada cable. La corriente avanza hasta el
            nodo: despacio en reposo y rápida al pensar. Las dos van siempre
            en marcha y se funden, para que el cambio no dé un salto. */}
        <g fill="none" strokeLinecap="butt">
          {CIRCUITS.map(({ wire }) => (
            <g key={wire}>
              <path
                d={wire}
                stroke={INK}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <path
                d={wire}
                strokeWidth={1.6}
                className="stroke-ai opacity-40"
              />
              <path
                d={wire}
                pathLength={100}
                strokeDasharray="22 28"
                strokeWidth={1.6}
                className={cn(
                  "animate-spark stroke-ai transition-opacity duration-500 [animation-duration:6s]",
                  !isResting && "opacity-0",
                )}
              />
              <path
                d={wire}
                pathLength={100}
                strokeDasharray="30 20"
                strokeWidth={2.2}
                className={cn(
                  "animate-spark stroke-ai drop-shadow-[0_0_2px_hsl(var(--ai))] transition-opacity duration-500 [animation-duration:0.6s]",
                  isResting && "opacity-0",
                )}
              />
            </g>
          ))}
        </g>
        {CIRCUITS.map(({ wire, node: [cx, cy] }) => (
          <g key={wire}>
            <circle cx={cx} cy={cy} r={3.8} fill={INK} />
            <circle
              cx={cx}
              cy={cy}
              r={1.8}
              className={cn("fill-ai", !isResting && "animate-pulse")}
            />
          </g>
        ))}
        <g fill={INK}>
          <circle cx="32" cy="57" r="11.5" />
          <circle cx="68" cy="57" r="11.5" />
          <path d="M50 63L55 72H45Z" stroke={INK} strokeWidth={2} />
        </g>

        {[32, 68].map((cx) =>
          mood === "happy" ? (
            // Ojos cerrados de alegría: ^ ^
            <path
              key={cx}
              d={`M${cx - 6} 60Q${cx} 49 ${cx + 6} 60`}
              fill="none"
              strokeWidth={4.5}
              className="stroke-ai"
            />
          ) : (
            // El parpadeo va por fuera para no pisar el movimiento de la mirada.
            <g
              key={cx}
              className={cn(
                isResting &&
                  "origin-center animate-blink [transform-box:fill-box]",
              )}
            >
              <motion.circle
                cx={cx}
                cy={57}
                r={4}
                className="fill-ai"
                animate={{ ...rest, ...eyes }}
              />
            </g>
          ),
        )}
        <g stroke={INK} strokeWidth={6}>
          <motion.path d="M35 39L45 46" animate={{ rotate: frown }} />
          <motion.path d="M65 39L55 46" animate={{ rotate: -frown }} />
        </g>
      </motion.g>

      {mood === "happy" &&
        STARS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <motion.path
              d="M0 -9Q1.5 -1.5 9 0Q1.5 1.5 0 9Q-1.5 1.5 -9 0Q-1.5 -1.5 0 -9Z"
              className={i % 2 ? "fill-ai" : "fill-primary"}
              stroke={INK}
              strokeWidth={2.5}
              initial={{ scale: 0, rotate: 0 }}
              animate={{ scale: [0, 1.3, 0], rotate: 90 }}
              transition={{ duration: 0.8, delay: i * 0.08 }}
            />
          </g>
        ))}

      {mood === "idea" && (
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.6, duration: 0.6 }}
          stroke={INK}
          strokeWidth={3.5}
        >
          <path d="M86 12H96V19H86Z" fill="#cfd6e6" />
          <path
            d="M86 12C86 7 80 5 80 -3A11 11 0 0 1 102 -3C102 5 96 7 96 12Z"
            fill="#fff27a"
          />
          <path
            d="M91 -22V-28M73 -14L69 -18M109 -14L113 -18"
            className="animate-pulse stroke-primary"
          />
        </motion.g>
      )}
    </svg>
  );
};

export default Skull;
