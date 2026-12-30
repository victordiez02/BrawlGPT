import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { useSmoothAnimation } from "@/hooks/useSmoothAnimation";
import type { SkullMood } from "@/lib/skullPoses";
import { cn } from "@/lib/utils";
import Skull from "./Skull";

/** El bote del medallón al celebrar y su sacudida al enfadarse. */
const HOP = {
  x: 0,
  scale: [1, 1.2, 0.95, 1.08, 1],
  transition: { duration: 0.7 },
};
const SHAKE = {
  x: [0, -7, 7, -6, 6, -3, 3, 0],
  scale: [1, 1.15, 1.1, 1.12, 1],
  transition: { duration: 0.8 },
};
const STILL = { x: 0, scale: 1 };

interface AiAvatarProps {
  mood: SkullMood;
  isThinking: boolean;
  /** Cambia para repetir el movimiento de la calavera. */
  beat: number;
  /** Han hecho clic en ella. */
  onPoke: () => void;
  className?: string;
}

/** La calavera en su medallón: en reposo solo brilla y al pensar se enciende. */
const AiAvatar = ({
  mood,
  isThinking,
  beat,
  onPoke,
  className,
}: AiAvatarProps) => {
  const { t } = useTranslation();
  const isAngry = mood === "angry";
  const hop = useSmoothAnimation(
    isAngry ? SHAKE : mood === "happy" ? HOP : STILL,
    beat,
  );

  return (
    <motion.div
      animate={hop}
      className={cn("relative flex items-center justify-center", className)}
    >
      <span
        className={cn(
          "absolute inset-0 animate-halo rounded-full blur-xl transition-colors",
          isAngry ? "bg-destructive" : "bg-ai",
        )}
      />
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
      {/* La onda de alegría o de enfado, que se sale de la tarjeta. */}
      {(mood === "happy" || isAngry) && (
        <span
          key={beat}
          className={cn(
            "pointer-events-none absolute inset-0 animate-ping rounded-full border-4 [animation-fill-mode:forwards] [animation-iteration-count:1]",
            isAngry ? "border-destructive" : "border-ai",
          )}
        />
      )}
      <Skull mood={mood} beat={beat} className="relative w-[78%]" />
      <button
        type="button"
        onClick={onPoke}
        // Pensando no se la interrumpe.
        disabled={isThinking}
        aria-label={t("poke_skull")}
        className="absolute inset-0 cursor-pointer rounded-full disabled:cursor-default"
      />
    </motion.div>
  );
};

export default AiAvatar;
