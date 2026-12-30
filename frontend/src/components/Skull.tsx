import { motion, type TargetAndTransition } from "motion/react";

const INK = "hsl(var(--ink))";
const BONE = "hsl(var(--primary))";
const CIRCUITS = ["M18 34H31L38 27H42", "M82 34H69L62 27H58", "M50 13V20"];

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
  /** Mira alrededor, tranquila. */
  idle: {
    eyes: { x: [0, -4, -4, 4, 4, 0], transition: loop(5) },
    frown: -30,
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

interface SkullProps {
  mood: SkullMood;
  className?: string;
}

/** La calavera del logo (public/favicon.svg), con vida. */
const Skull = ({ mood, className }: SkullProps) => {
  const { head = {}, eyes = {}, frown = 0, jaw = {} }: Pose = POSES[mood];
  const rest = { x: 0, y: 0, rotate: 0, scale: 1 };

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

        <g fill="none" strokeWidth={3.6}>
          {CIRCUITS.map((d) => (
            <g key={d}>
              <path d={d} stroke={INK} />
              {mood !== "idle" && (
                <path
                  d={d}
                  pathLength={100}
                  strokeDasharray="30 170"
                  className="animate-spark stroke-ai"
                />
              )}
            </g>
          ))}
        </g>
        <g fill={INK}>
          <circle cx="44" cy="27" r="3.6" />
          <circle cx="56" cy="27" r="3.6" />
          <circle cx="50" cy="21" r="3.6" />
          <circle cx="32" cy="57" r="11.5" />
          <circle cx="68" cy="57" r="11.5" />
          <path d="M50 63L55 72H45Z" stroke={INK} strokeWidth={2} />
        </g>

        {[32, 68].map((cx) => (
          <motion.circle
            key={cx}
            cx={cx}
            cy={57}
            r={4}
            className="fill-ai"
            animate={{ ...rest, ...eyes }}
          />
        ))}
        <g stroke={INK} strokeWidth={6}>
          <motion.path d="M35 39L45 46" animate={{ rotate: frown }} />
          <motion.path d="M65 39L55 46" animate={{ rotate: -frown }} />
        </g>
      </motion.g>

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
