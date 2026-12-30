import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { useReaction } from "@/hooks/useReaction";
import { LINE_LOGO_TRACES, LOGO_TRACES, SKULL_TRACES } from "@/lib/circuits";
import { cn } from "@/lib/utils";
import Circuit from "./Circuit";
import Skull from "./Skull";

/**
 * El logo con la calavera viva. logo-words.svg es logo.svg sin ella, y aquí se
 * pone en el mismo sitio (translate, giro y escala) que tiene en el original.
 */
const Logo = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  const reaction = useReaction();

  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", bounce: 0.5, duration: 0.7 }}
      className={cn("relative", className)}
    >
      <span className="absolute left-[65%] top-[51%] aspect-square w-[23%] animate-halo rounded-full bg-ai blur-xl" />
      <img src="/logo-words.svg" alt="BrawlGPT" className="relative w-full" />
      <svg
        viewBox="0 0 720 360"
        aria-hidden
        className="pointer-events-none absolute inset-0 w-full"
      >
        <Circuit traces={LOGO_TRACES} width={9} />
      </svg>
      <button
        type="button"
        onClick={() => reaction.react("annoyed")}
        aria-label={t("poke_skull")}
        className="absolute left-[65.375%] top-[51.111%] aspect-square w-[22.5%] origin-[46.3%_46.3%] rotate-[8deg] cursor-pointer rounded-full"
      >
        <Skull
          mood={reaction.mood ?? "idle"}
          beat={reaction.beat}
          className="w-full"
        />
      </button>
    </motion.div>
  );
};

/** El logo en una línea, el de la cabecera, con sus cables encendidos. */
export const LineLogo = ({ className }: { className?: string }) => (
  <span className={cn("relative block", className)}>
    <img src="/logo-line.svg" alt="BrawlGPT" className="h-full" />
    <svg
      viewBox="0 0 536 96"
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full"
    >
      <Circuit traces={LINE_LOGO_TRACES} width={3.5} />
      {/* La calavera, donde la pone el archivo. */}
      <g transform="translate(2 5) scale(.86)">
        <Circuit traces={SKULL_TRACES} />
      </g>
    </svg>
  </span>
);

export default Logo;
