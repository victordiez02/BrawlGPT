import { useTranslation } from "react-i18next";
import { Swords, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTeamTurns, type Picks, type Team, TEAMS } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { teamStyles } from "./teamStyles";

interface DraftCompletionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  picks: Picks;
  firstPick: Team;
}

const DraftCompletionDialog = ({
  isOpen,
  onClose,
  picks,
  firstPick,
}: DraftCompletionDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[90vw] max-w-3xl">
        <DialogHeader className="items-center">
          <DialogTitle className="flex items-center gap-2">
            <Trophy />
            {t("draft_completed")}
            <Trophy />
          </DialogTitle>
          <DialogDescription>{t("draft_completion_message")}</DialogDescription>
          <p className="ink-tag bg-primary text-sm text-primary-foreground">
            <Swords size={18} />
            {t("good_luck")}
          </p>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-6 py-4">
          {TEAMS.map((team) => (
            <div key={team}>
              <h3
                className={`${teamStyles[team].background} rounded-t-lg border-2 border-foreground p-2 text-center font-bold text-white`}
              >
                {t(`team_${team}`)}
              </h3>
              <ul className="space-y-2 rounded-b-lg border-2 border-t-0 border-foreground bg-muted/60 p-4">
                {getTeamTurns(team, firstPick).map((turn) => (
                  <li
                    key={turn}
                    className="flex items-center space-x-2 rounded-lg border-2 border-foreground/70 bg-card p-2 font-medium"
                  >
                    <img
                      src={picks[turn]?.image}
                      alt=""
                      className={`h-12 w-12 rounded-full border-2 object-cover ${teamStyles[team].border}`}
                      onError={showPlaceholder}
                    />
                    <span>{picks[turn]?.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button onClick={onClose} className="w-full">
            {t("close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DraftCompletionDialog;
