import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { trackTraces } from "@/lib/circuits";
import {
  getMissingTurns,
  getTurnTeam,
  PHASE_TURNS,
  type Picks,
  type Team,
} from "@/lib/draft";
import { cn } from "@/lib/utils";
import CircuitField from "./CircuitField";
import { teamStyles } from "./styles";

interface TurnTrackProps {
  picks: Picks;
  firstPick: Team;
  /** Turno en el que va el draft (1-4), o 0 si ha terminado. */
  current: number;
  /** La IA puede recomendar ese turno. */
  isAskable: boolean;
  isThinking: boolean;
}

/** Los cuatro turnos del draft en orden, con los picks de cada uno. */
const TurnTrack = ({
  picks,
  firstPick,
  current,
  isAskable,
  isThinking,
}: TurnTrackProps) => {
  const { t } = useTranslation();
  const missing = getMissingTurns(picks);

  return (
    <div className="relative">
      <CircuitField
        draw={trackTraces}
        width={5}
        isLong
        isBusy={isThinking}
        className="absolute inset-0 size-full"
      />
      <ol aria-label={t("turn_order")} className="relative flex gap-3">
        {PHASE_TURNS.map((turns, i) => {
          const team = getTurnTeam(turns[0], firstPick);
          const isCurrent = current === i + 1;
          const hasMissing = turns.some((turn) => missing.includes(turn));
          return (
            <li
              key={i}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex min-w-0 flex-col items-center gap-1 rounded-lg border-[3px] bg-muted py-1.5",
                turns.length > 1 ? "flex-[1.5]" : "flex-1",
                isCurrent && !isAskable && "border-primary",
                hasMissing && "border-dashed border-primary",
                isCurrent &&
                  isAskable &&
                  "border-ai bg-[hsl(var(--glow))] shadow-[0_0_16px_hsl(var(--ai)/0.8)]",
              )}
            >
              <span className="flex gap-1">
                {turns.map((turn) => (
                  <span
                    key={turn}
                    className={cn(
                      "flex size-6 items-center justify-center rounded border-2 text-sm",
                      teamStyles[team].background,
                      !picks[turn] && !isCurrent && "opacity-55",
                      missing.includes(turn) &&
                        "border-dashed !border-primary !bg-ink text-primary !opacity-100",
                    )}
                  >
                    {picks[turn] ? (
                      <Check className="size-4" strokeWidth={4} />
                    ) : (
                      turn + 1
                    )}
                  </span>
                ))}
              </span>
              <span className="text-xs leading-none">{t(`side_${team}`)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default TurnTrack;
