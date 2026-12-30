import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTeamTurns, type Picks, type Team, TEAMS } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";

interface DraftCompletionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  picks: Picks;
  firstPick: Team;
}

/** Los dos equipos frente a frente, como al empezar una partida. */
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
        className="arena max-w-4xl space-y-5 overflow-x-hidden p-5 text-center"
      >
        <div className="space-y-2">
          <DialogTitle className="text-3xl sm:text-4xl">
            {t("draft_completed")}
          </DialogTitle>
          <DialogDescription className="text-white">
            {t("good_luck")}
          </DialogDescription>
        </div>
        <div className="grid gap-5 md:grid-cols-2 md:gap-12">
          {TEAMS.map((team) => (
            <div key={team}>
              <h3 className="mb-3 text-xl">{t(`team_${team}`)}</h3>
              <ul className="grid grid-cols-3 gap-1">
                {getTeamTurns(team, firstPick).map((turn, i) => (
                  <motion.li
                    key={turn}
                    initial={{ opacity: 0, x: team === "blue" ? -80 : 80 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      type: "spring",
                      bounce: 0.35,
                      duration: 0.6,
                      delay: 0.15 + i * 0.1,
                    }}
                  >
                    <img
                      src={picks[turn]?.model}
                      alt=""
                      onError={showPlaceholder}
                      className="mx-auto h-32 object-contain object-bottom sm:h-48"
                    />
                    <p className="game-text mt-1 text-sm sm:text-base">
                      {picks[turn]?.name}
                    </p>
                  </motion.li>
                ))}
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
