import { useTranslation } from "react-i18next";
import { UserRound } from "lucide-react";
import type { Picks, Team } from "@/lib/draft";
import DraftSlot from "./DraftSlot";
import { teamStyles } from "./teamStyles";

interface DraftTeamProps {
  team: Team;
  /** Turnos de este equipo. */
  turns: number[];
  picks: Picks;
  onRemove: (turn: number) => void;
  onMove: (from: number, to: number) => void;
}

const DraftTeam = ({ team, turns, picks, ...actions }: DraftTeamProps) => {
  const { t } = useTranslation();

  return (
    <div>
      <div
        className={`${teamStyles[team].background} rounded-t-xl border-2 border-foreground p-2 text-white`}
      >
        <h3 className="flex items-center justify-center font-display text-lg font-bold uppercase tracking-wide">
          <UserRound size={20} className="mr-2" />
          {t(`team_${team}`)}
        </h3>
      </div>
      <div className="grid grid-cols-3 gap-3 rounded-b-xl border-2 border-t-0 border-foreground bg-card p-4">
        {turns.map((turn) => (
          <DraftSlot
            key={turn}
            turn={turn}
            team={team}
            brawler={picks[turn]}
            isNext={turn === picks.indexOf(null)}
            {...actions}
          />
        ))}
      </div>
    </div>
  );
};

export default DraftTeam;
