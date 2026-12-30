import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { type Brawler, brawlers } from "@/lib/brawlers";
import { getTeamTurns, type Picks, TEAMS } from "@/lib/draft";
import { type GameMap, localName } from "@/lib/maps";
import { cn } from "@/lib/utils";
import Skull, { type SkullMood } from "./Skull";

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

  const steps: { mood: SkullMood; text: string }[] = [
    {
      mood: "read",
      text: t("think_map", { map: localName(map, i18n.language) }),
    },
  ];
  if (bans.length > 0) {
    steps.push({
      mood: "reject",
      text: t("think_bans", { total: bans.length }),
    });
  }
  if (rivals) {
    steps.push({ mood: "hunt", text: t("think_rivals", { names: rivals }) });
  }
  if (allies) {
    steps.push({ mood: "match", text: t("think_allies", { names: allies }) });
  }
  const available = brawlers.length - bans.length - picked;
  steps.push(
    { mood: "compare", text: t("think_compare", { total: available }) },
    { mood: "idea", text: t("think_write") },
  );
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
    <div className="flex flex-col items-center gap-5 pt-5">
      <div className="relative flex size-36 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-ai/25 [animation-duration:1.6s]" />
        <span className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(transparent_35%,hsl(var(--ai)))] [animation-duration:1.1s]" />
        <span className="absolute inset-1.5 rounded-full border-[3px] bg-muted" />
        <Skull mood={steps[current].mood} className="relative w-28" />
      </div>
      <ol className="w-full space-y-1 text-sm">
        {steps.slice(0, current + 1).map(({ text }, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-1",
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
            {text}
          </motion.li>
        ))}
      </ol>
    </div>
  );
};

export default AiThinking;
