import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { SkullMood } from "@/components/Skull";
import type { SuggestionsState } from "@/hooks/useSuggestions";
import { type Brawler, brawlers } from "@/lib/brawlers";
import { getTeamTurns, type Picks, TEAMS } from "@/lib/draft";
import { type GameMap, localName } from "@/lib/maps";

const STEP_MS = 850;

export interface ThinkingStep {
  mood: SkullMood;
  text: string;
}

/**
 * Lo que va haciendo la IA mientras piensa: lo que enseña es lo que de verdad
 * recibe del draft.
 */
export const useThinkingSteps = (
  state: SuggestionsState,
  map: GameMap,
  picks: Picks,
  bans: Brawler[],
) => {
  const { t, i18n } = useTranslation();
  // El avance es de una petición concreta: la siguiente empieza de cero.
  const [progress, setProgress] = useState({ request: state, step: 0 });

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

  const steps: ThinkingStep[] = [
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
    if (state.status !== "loading") return;
    // El último paso se queda activo hasta que llega la respuesta.
    const timer = setInterval(
      () =>
        setProgress((previous) => ({
          request: state,
          step:
            previous.request === state ? Math.min(previous.step + 1, last) : 1,
        })),
      STEP_MS,
    );
    return () => clearInterval(timer);
  }, [state, last]);

  const current =
    progress.request === state ? Math.min(progress.step, last) : 0;

  return { steps, current };
};
