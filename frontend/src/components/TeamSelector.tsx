import { useTranslation } from "react-i18next";
import { TEAMS, type Team } from "@/lib/draft";
import { cn } from "@/lib/utils";
import { teamStyles } from "./teamStyles";

interface TeamSelectorProps {
  selected: Team;
  onSelect: (team: Team) => void;
}

const TeamSelector = ({ selected, onSelect }: TeamSelectorProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex animate-slide-in flex-col items-center space-y-4">
      <p className="font-display text-sm">{t("who_picks_first")}</p>
      {TEAMS.map((team) => (
        <button
          key={team}
          onClick={() => onSelect(team)}
          aria-pressed={team === selected}
          className={cn(
            "glass-card flex w-full max-w-xs items-center justify-center gap-3 px-6 py-4 font-brawl text-lg",
            team === selected ? teamStyles[team].ring : "opacity-90",
          )}
        >
          <span
            className={`h-6 w-6 rounded-full border-2 border-foreground ${teamStyles[team].background}`}
          />
          {t(`team_${team}`)}
        </button>
      ))}
    </div>
  );
};

export default TeamSelector;
