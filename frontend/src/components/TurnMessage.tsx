import { useTranslation } from "react-i18next";
import { Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getSkippedTurns,
  getTurnTeam,
  PHASE_TURNS,
  type Picks,
  type Team,
  type TurnStatus,
} from "@/lib/draft";

interface TurnMessageProps {
  status: TurnStatus;
  picks: Picks;
  firstPick: Team;
  onRemove: (turn: number) => void;
}

/** Dice si se le puede preguntar a la IA ahora y, si no, por qué. */
const TurnMessage = ({
  status,
  picks,
  firstPick,
  onRemove,
}: TurnMessageProps) => {
  const { t } = useTranslation();
  const turns = status.phase ? PHASE_TURNS[status.phase - 1] : [];
  /** Los números de los picks del turno, para los textos. */
  const numbers = { first: turns[0] + 1, second: turns[1] + 1 };

  let title: string;
  let text: string;
  if (status.kind === "complete") {
    title = t("draft_completed");
    text = t("complete_desc");
  } else if (status.kind === "skipped") {
    title = t("skipped_title");
    text = t("skipped_desc", {
      picks: getSkippedTurns(picks)
        .map((turn) => turn + 1)
        .join(", "),
    });
  } else if (status.kind === "midway") {
    title = t("midway_title");
    text = t("midway_desc", numbers);
  } else {
    const team = getTurnTeam(turns[0], firstPick);
    title = t(`turn_of_${team}`);
    text =
      turns.length > 1
        ? t("ready_two", numbers)
        : t("ready_one", { pick: numbers.first });
  }

  return (
    <div className="space-y-1.5 text-center">
      <h3 className="text-lg">{title}</h3>
      <p className="text-balance text-sm leading-snug text-muted-foreground">
        {text}
      </p>
      {status.kind === "midway" && (
        <Button onClick={() => onRemove(turns[0])}>
          <Undo2 />
          {t("remove_to_ask", { number: numbers.first })}
        </Button>
      )}
    </div>
  );
};

export default TurnMessage;
