import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import Skull from "./Skull";

/**
 * El logo con la calavera viva. logo-words.svg es logo.svg sin ella, y aquí se
 * pone en el mismo sitio (translate, giro y escala) que tiene en el original.
 */
const Logo = ({ className }: { className?: string }) => (
  <motion.div
    initial={{ scale: 0.5, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: "spring", bounce: 0.5, duration: 0.7 }}
    className={cn("relative", className)}
  >
    <span className="absolute left-[65%] top-[51%] aspect-square w-[23%] animate-halo rounded-full bg-ai blur-xl" />
    <img src="/logo-words.svg" alt="BrawlGPT" className="relative w-full" />
    <Skull
      mood="idle"
      className="absolute left-[65.375%] top-[51.111%] w-[22.5%] origin-[46.3%_46.3%] rotate-[8deg]"
    />
  </motion.div>
);

export default Logo;
