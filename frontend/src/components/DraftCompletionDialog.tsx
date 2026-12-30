import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTeamTurns, type Picks, type Team, TEAMS } from "@/lib/draft";
import PickTile from "./PickTile";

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
      <DialogContent
        closeLabel={t("close")}
        className="arena max-w-3xl space-y-6 p-6 text-center"
      >
        <div className="space-y-1">
          <DialogTitle className="text-3xl">{t("draft_completed")}</DialogTitle>
          <DialogDescription className="text-white/80">
            {t("good_luck")}
          </DialogDescription>
        </div>
        <div className="grid gap-6 md:grid-cols-2 md:gap-10">
          {TEAMS.map((team) => (
            <div key={team}>
              <h3 className="mb-3 text-lg">{t(`team_${team}`)}</h3>
              <ul className="grid grid-cols-3 gap-3">
                {getTeamTurns(team, firstPick).map((turn) => {
                  const brawler = picks[turn];
                  return (
                    brawler && (
                      <li key={turn}>
                        <PickTile brawler={brawler} team={team} />
                      </li>
                    )
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <DialogClose asChild>
          <Button variant="primary" size="lg">
            {t("back_to_draft")}
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
};

export default DraftCompletionDialog;
