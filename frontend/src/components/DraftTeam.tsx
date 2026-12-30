import { useTranslation } from "react-i18next";
import type { Picks, Team } from "@/lib/draft";
import { cn } from "@/lib/utils";
import DraftSlot from "./DraftSlot";

interface DraftTeamProps {
  team: Team;
  /** Turnos de este equipo. */
  turns: number[];
  picks: Picks;
  /** Turnos que está eligiendo la IA. */
  thinkingTurns: number[];
  /** Turnos que acaba de rellenar la IA. */
  aiTurns: number[];
  onSelect: () => void;
  onRemove: (turn: number) => void;
  onMove: (from: number, to: number) => void;
}

const DraftTeam = ({
  team,
  turns,
  picks,
  thinkingTurns,
  aiTurns,
  ...actions
}: DraftTeamProps) => {
  const { t } = useTranslation();
  const name = t(`team_${team}`);

  return (
    <div role="group" aria-label={name}>
      <h2 className={cn("mb-3 text-xl", team === "red" && "text-right")}>
        {name}
      </h2>
      <ol className="grid grid-cols-3 gap-3 sm:gap-4">
        {turns.map((turn) => (
          <DraftSlot
            key={turn}
            turn={turn}
            team={team}
            brawler={picks[turn]}
            isThinking={thinkingTurns.includes(turn)}
            isFromAi={aiTurns.includes(turn)}
            isNext={turn === picks.indexOf(null)}
            {...actions}
          />
        ))}
      </ol>
    </div>
  );
};

export default DraftTeam;
