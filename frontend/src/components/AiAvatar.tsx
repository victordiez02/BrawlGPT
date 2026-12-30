import { motion } from "motion/react";
import type { SkullMood } from "@/lib/skullPoses";
import { cn } from "@/lib/utils";
import Skull from "./Skull";

interface AiAvatarProps {
  mood: SkullMood;
  isThinking: boolean;
  /** Veces que se ha elegido una opción: cada una repite la celebración. */
  cheers?: number;
  className?: string;
}

/** La calavera en su medallón: en reposo solo brilla y al pensar se enciende. */
const AiAvatar = ({
  mood,
  isThinking,
  cheers = 0,
  className,
}: AiAvatarProps) => (
  <motion.div
    animate={{ scale: mood === "happy" ? [1, 1.06, 1] : 1 }}
    transition={{ duration: 0.4 }}
    className={cn("relative flex items-center justify-center", className)}
  >
    <span className="absolute inset-0 animate-halo rounded-full bg-ai blur-xl" />
    {/* Al pensar se enciende poco a poco: el brillo, el aro y luego la onda. */}
    <span
      className={cn(
        "absolute inset-0 rounded-full bg-ai opacity-0 blur-xl transition-opacity duration-700",
        isThinking && "opacity-40",
      )}
    />
    <span
      className={cn(
        "absolute inset-0 opacity-0 transition-opacity delay-500 duration-700",
        isThinking && "opacity-100",
      )}
    >
      <span className="block size-full animate-ping rounded-full bg-ai/25 [animation-duration:1.6s]" />
    </span>
    <span
      className={cn(
        "absolute inset-0 animate-spin rounded-full bg-[conic-gradient(transparent_35%,hsl(var(--ai)))] opacity-0 transition-opacity duration-700 [animation-duration:1.1s]",
        isThinking && "opacity-100",
      )}
    />
    <span className="absolute inset-1.5 rounded-full border-[3px] bg-muted" />
    <Skull mood={mood} beat={cheers} className="relative w-[78%]" />
  </motion.div>
);

export default AiAvatar;
