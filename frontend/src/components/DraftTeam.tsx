import { useTranslation } from "react-i18next";
import type { Brawler } from "@/lib/brawlers";
import { PHASE_TURNS, type Picks, type Team } from "@/lib/draft";
import { cn } from "@/lib/utils";
import DraftSlot from "./DraftSlot";

interface DraftTeamProps {
  team: Team;
  /** Turnos de este equipo. */
  turns: number[];
  picks: Picks;
  /** Turnos que la IA puede recomendar ahora, o está recomendando. */
  targetTurns: number[];
  /** Huecos que habría que haber rellenado ya. */
  missingTurns: number[];
  /** Turnos que está eligiendo la IA. */
  thinkingTurns: number[];
  /** Turnos que acaba de rellenar la IA. */
  aiTurns: number[];
  /** El brawler que pondría en un pick la opción que se está mirando. */
  getPreview: (turn: number) => Brawler | undefined;
  onSelect: () => void;
  onRemove: (turn: number) => void;
}

const DraftTeam = ({
  team,
  turns,
  picks,
  targetTurns,
  missingTurns,
  thinkingTurns,
  aiTurns,
  getPreview,
  ...actions
}: DraftTeamProps) => {
  const { t } = useTranslation();
  const name = t(`team_${team}`);
  const next = picks.indexOf(null);
  // Los picks seguidos de un equipo son un mismo turno: van bajo una llave.
  const groups = PHASE_TURNS.map((phase, i) => ({
    number: i + 1,
    picks: phase.filter((turn) => turns.includes(turn)),
  })).filter((group) => group.picks.length > 0);

  return (
    <div role="group" aria-label={name}>
      <div
        className={cn(
          "mb-2.5 flex items-center gap-3",
          team === "red" && "flex-row-reverse",
        )}
      >
        <h2 className="text-xl">{name}</h2>
        {turns.includes(next) && (
          <span className="rounded-md border-2 bg-white px-2 py-0.5 text-xs text-ink animate-in zoom-in-75">
            {t("their_turn")}
          </span>
        )}
      </div>
      <ol className="grid grid-cols-3 gap-x-3 sm:gap-x-4">
        {groups.map((group) => {
          const isTarget = group.picks.some((turn) =>
            targetTurns.includes(turn),
          );
          const isMissing = group.picks.some((turn) =>
            missingTurns.includes(turn),
          );
          return (
            <li
              key={group.number}
              className={cn(group.picks.length > 1 && "col-span-2")}
            >
              <ol
                className={cn(
                  "grid gap-x-3 sm:gap-x-4",
                  group.picks.length > 1 && "grid-cols-2",
                )}
              >
                {group.picks.map((turn) => (
                  <DraftSlot
                    key={turn}
                    turn={turn}
                    team={team}
                    brawler={picks[turn]}
                    isTarget={targetTurns.includes(turn)}
                    isMissing={
                      missingTurns.includes(turn) && !targetTurns.includes(turn)
                    }
                    isThinking={thinkingTurns.includes(turn)}
                    isFromAi={aiTurns.includes(turn)}
                    isNext={turn === next}
                    preview={getPreview(turn)}
                    {...actions}
                  />
                ))}
              </ol>
              <p
                className={cn(
                  "relative mx-2 mt-0.5 flex h-4 items-end justify-center rounded-b-md border-x-[3px] border-b-[3px]",
                  isTarget
                    ? "border-ai"
                    : isMissing
                      ? "border-primary"
                      : "border-white/45",
                )}
              >
                <span
                  className={cn(
                    "absolute -bottom-2.5 whitespace-nowrap rounded px-1.5 text-xs",
                    isTarget
                      ? "bg-ai text-ink"
                      : isMissing
                        ? "bg-primary text-ink"
                        : "bg-ink/80 text-white",
                  )}
                >
                  {t("turn_label", { number: group.number })}
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default DraftTeam;
