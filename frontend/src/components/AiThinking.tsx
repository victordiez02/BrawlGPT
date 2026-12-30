import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { type Brawler, brawlers } from "@/lib/brawlers";
import { getTeamTurns, type Picks, TEAMS } from "@/lib/draft";
import { type GameMap, localName } from "@/lib/maps";
import { cn } from "@/lib/utils";

const STEP_MS = 850;

interface AiThinkingProps {
  map: GameMap;
  picks: Picks;
  bans: Brawler[];
}

/** La IA pensando: lo que enseña es lo que de verdad recibe del draft. */
const AiThinking = ({ map, picks, bans }: AiThinkingProps) => {
  const { t, i18n } = useTranslation();
  const [current, setCurrent] = useState(0);

  // Da igual qué color empieza: solo importa de qué equipo es el turno.
  const next = picks.indexOf(null);
  const names = (isOurs: boolean) =>
    TEAMS.map((team) => getTeamTurns(team, "blue"))
      .filter((turns) => turns.includes(next) === isOurs)
      .flat()
      .flatMap((turn) => picks[turn]?.name ?? [])
      .join(", ");
  const rivals = names(false);
  const allies = names(true);
  const picked = picks.filter(Boolean).length;

  const steps = [
    t("think_map", { map: localName(map, i18n.language) }),
    bans.length > 0 && t("think_bans", { total: bans.length }),
    rivals && t("think_rivals", { names: rivals }),
    allies && t("think_allies", { names: allies }),
    t("think_compare", { total: brawlers.length - bans.length - picked }),
    t("think_write"),
  ].filter(Boolean);
  const last = steps.length - 1;

  useEffect(() => {
    // El último paso se queda activo hasta que llega la respuesta.
    const timer = setInterval(
      () => setCurrent((step) => Math.min(step + 1, last)),
      STEP_MS,
    );
    return () => clearInterval(timer);
  }, [last]);

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      <div className="relative flex size-32 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-ai/25 [animation-duration:1.6s]" />
        <span className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(transparent_35%,hsl(var(--ai)))] [animation-duration:1.1s]" />
        <span className="absolute inset-1.5 rounded-full border-[3px] bg-muted" />
        <img
          src="/resources/IconoApp.png"
          alt=""
          className="relative w-20 animate-breathe [animation-duration:0.8s]"
        />
      </div>
      <ol className="w-full space-y-2 text-sm">
        {steps.slice(0, current + 1).map((step, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2",
              i === current ? "bg-ai/25" : "text-muted-foreground",
            )}
          >
            {i < current ? (
              <Check
                className="size-4 shrink-0 text-[#5dff3b]"
                strokeWidth={4}
              />
            ) : (
              <span className="mx-0.5 size-3 shrink-0 animate-pulse rounded-full bg-ai" />
            )}
            {step}
          </motion.li>
        ))}
      </ol>
    </div>
  );
};

export default AiThinking;
