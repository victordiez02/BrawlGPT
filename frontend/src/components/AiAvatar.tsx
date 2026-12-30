import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import Skull, { type SkullMood } from "./Skull";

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
    animate={{ scale: mood === "happy" ? [1, 1.2, 0.95, 1.08, 1] : 1 }}
    transition={{ duration: 0.7 }}
    className={cn("relative flex items-center justify-center", className)}
  >
    <span
      className={cn(
        "absolute inset-0 rounded-full bg-ai blur-xl",
        isThinking ? "opacity-40" : "animate-halo",
      )}
    />
    {isThinking && (
      <span className="absolute inset-0 animate-ping rounded-full bg-ai/25 [animation-duration:1.6s]" />
    )}
    <span
      className={cn(
        "absolute inset-0 rounded-full bg-[conic-gradient(transparent_35%,hsl(var(--ai)))] transition-opacity duration-500",
        isThinking ? "animate-spin [animation-duration:1.1s]" : "opacity-0",
      )}
    />
    <span className="absolute inset-1.5 rounded-full border-[3px] bg-muted" />
    {mood === "happy" && (
      <span
        key={`ring-${cheers}`}
        className="absolute inset-0 animate-ping rounded-full border-4 border-ai [animation-fill-mode:forwards] [animation-iteration-count:1]"
      />
    )}
    <Skull key={`skull-${cheers}`} mood={mood} className="relative w-[78%]" />
  </motion.div>
);

export default AiAvatar;
