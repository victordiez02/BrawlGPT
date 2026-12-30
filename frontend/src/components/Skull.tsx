import { AnimatePresence, motion } from "motion/react";
import { useSmoothAnimation } from "@/hooks/useSmoothAnimation";
import { POSE, RESTING, type SkullMood } from "@/lib/skullPoses";
import { cn } from "@/lib/utils";

const INK = "hsl(var(--ink))";
const BONE = "hsl(var(--primary))";
/** Cables de la frente y el nodo en el que acaba cada uno. */
const CIRCUITS = [
  { wire: "M18 34H31L38 28H42.5", node: [42.5, 28] },
  { wire: "M82 34H69L62 28H57.5", node: [57.5, 28] },
  { wire: "M50 13V21", node: [50, 21] },
];
/** El símbolo de enfado de los cómics. */
const VEIN = "M-9 -3Q-3 -3 -3 -9M3 -9Q3 -3 9 -3M9 3Q3 3 3 9M-3 9Q-3 3 -9 3";
/** Destellos que saltan a su alrededor cuando se pone contenta. */
const STARS = [
  [2, 20],
  [98, 16],
  [103, 68],
  [-3, 72],
  [50, -5],
];

interface SkullProps {
  mood: SkullMood;
  /** Cambia para repetir el movimiento desde el principio. */
  beat?: number;
  className?: string;
}

/** La calavera del logo (public/favicon.svg), con vida. */
const Skull = ({ mood, beat, className }: SkullProps) => {
  const pose = POSE[mood];
  const { frown } = pose;
  const head = useSmoothAnimation(pose.head, beat);
  const eyes = useSmoothAnimation(pose.eyes, beat);
  const jaw = useSmoothAnimation(pose.jaw, beat);
  const isResting = RESTING.includes(mood);
  const isHappy = mood === "happy";
  const isAngry = mood === "angry";
  // Enfadada, las luces se le ponen rojas.
  const light = isAngry ? "fill-destructive" : "fill-ai";
  const current = isAngry ? "stroke-destructive" : "stroke-ai";

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      data-mood={mood}
      className={className}
      overflow="visible"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <motion.g animate={head}>
        <motion.g animate={jaw} stroke={INK}>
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
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d={wire}
                strokeWidth={2.4}
                className={cn(current, "opacity-40")}
              />
              <path
                d={wire}
                pathLength={100}
                strokeDasharray="22 28"
                strokeWidth={2.4}
                className={cn(
                  "animate-spark transition-opacity duration-500 [animation-duration:6s]",
                  current,
                  !isResting && "opacity-0",
                )}
              />
              <path
                d={wire}
                pathLength={100}
                strokeDasharray="30 20"
                strokeWidth={3}
                className={cn(
                  "animate-spark transition-opacity duration-500 [animation-duration:0.6s]",
                  current,
                  isAngry
                    ? "drop-shadow-[0_0_2px_hsl(var(--destructive))]"
                    : "drop-shadow-[0_0_2px_hsl(var(--ai))]",
                  isResting && "opacity-0",
                )}
              />
            </g>
          ))}
        </g>
        {CIRCUITS.map(({ wire, node: [cx, cy] }) => (
          <g key={wire}>
            <circle cx={cx} cy={cy} r={4.8} fill={INK} />
            <circle
              cx={cx}
              cy={cy}
              r={2.3}
              className={cn(light, !isResting && "animate-pulse")}
            />
          </g>
        ))}
        <g fill={INK}>
          <circle cx="32" cy="57" r="11.5" />
          <circle cx="68" cy="57" r="11.5" />
          <path d="M50 63L55 72H45Z" stroke={INK} strokeWidth={2} />
        </g>

        {[32, 68].map((cx) => (
          <g key={cx}>
            {/* El parpadeo va por fuera para no pisar el movimiento de la mirada. */}
            <g
              className={cn(
                "transition-opacity",
                isResting &&
                  "origin-center animate-blink [transform-box:fill-box]",
                isHappy && "opacity-0",
              )}
            >
              <motion.circle
                cx={cx}
                cy={57}
                r={4}
                className={light}
                animate={eyes}
              />
            </g>
            {/* Ojos cerrados de alegría: ^ ^ */}
            <path
              d={`M${cx - 6} 60Q${cx} 49 ${cx + 6} 60`}
              fill="none"
              strokeWidth={4.5}
              className={cn(
                "stroke-ai transition-opacity",
                !isHappy && "opacity-0",
              )}
            />
          </g>
        ))}
        <g stroke={INK} strokeWidth={6}>
          <motion.path d="M35 39L45 46" animate={{ rotate: frown }} />
          <motion.path d="M65 39L55 46" animate={{ rotate: -frown }} />
        </g>
      </motion.g>

      {isAngry && (
        <g key={beat} transform="translate(90 14)" fill="none">
          <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.5, 1, 1.35, 1, 1.25, 1] }}
            transition={{ duration: 1.2 }}
          >
            <path d={VEIN} stroke={INK} strokeWidth={9} />
            <path d={VEIN} className="stroke-destructive" strokeWidth={4.5} />
          </motion.g>
        </g>
      )}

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

      <AnimatePresence>
        {mood === "idea" && (
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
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
      </AnimatePresence>
    </svg>
  );
};

export default Skull;
