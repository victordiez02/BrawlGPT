import type { RefCallback } from "react";
import { useDrag, useDrop } from "react-dnd";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react";
import type { Brawler } from "@/lib/brawlers";
import { LAST_TURN, type Team } from "@/lib/draft";
import { cn } from "@/lib/utils";
import BrawlerCard from "./BrawlerCard";
import { teamStyles } from "./teamStyles";

export const DRAG_TYPE = "PICK";
export interface DragItem {
  turn: number;
}

interface DraftSlotProps {
  turn: number;
  team: Team;
  brawler: Brawler | null;
  /** Es el siguiente pick que toca. */
  isNext: boolean;
  onRemove: (turn: number) => void;
  onMove: (from: number, to: number) => void;
}

const scrollToBrawlerGrid = () =>
  document
    .querySelector(".brawler-grid")
    ?.scrollIntoView({ behavior: "smooth" });

const DraftSlot = ({
  turn,
  team,
  brawler,
  isNext,
  onRemove,
  onMove,
}: DraftSlotProps) => {
  const { t } = useTranslation();
  const isLocked = turn === LAST_TURN && !brawler;

  const [{ isDragging }, drag] = useDrag({
    type: DRAG_TYPE,
    item: { turn } satisfies DragItem,
    canDrag: brawler !== null,
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });
  const [{ isOver }, drop] = useDrop({
    accept: DRAG_TYPE,
    canDrop: (item: DragItem) => item.turn !== turn && !isLocked,
    drop: (item) => onMove(item.turn, turn),
    collect: (monitor) => ({ isOver: monitor.isOver() && monitor.canDrop() }),
  });

  return (
    <div className="flex flex-col items-center space-y-2">
      <div
        ref={drop as unknown as RefCallback<HTMLDivElement>}
        className={cn(
          "aspect-square w-full",
          teamStyles[team].slot,
          isNext && !isLocked && "animate-pulse-soft ring-2 ring-yellow-400",
          isOver && "ring-2 ring-white",
          isLocked && "opacity-70",
        )}
      >
        {brawler ? (
          <div
            ref={drag as unknown as RefCallback<HTMLDivElement>}
            className={cn("h-full w-full", isDragging && "opacity-50")}
            onContextMenu={(event) => {
              event.preventDefault();
              onRemove(turn);
            }}
          >
            <BrawlerCard brawler={brawler} team={team} fill />
          </div>
        ) : (
          <button
            type="button"
            className="flex h-full w-full flex-col items-center justify-center font-display text-sm"
            onClick={scrollToBrawlerGrid}
            disabled={isLocked}
          >
            {isLocked && <Lock size={24} className="mb-1" />}
            {isLocked ? t("locked") : isNext && t("select")}
          </button>
        )}
      </div>
      <span className="w-full truncate text-center font-display text-xs font-medium text-muted-foreground">
        {t("pick_label", { number: turn + 1 })}
      </span>
    </div>
  );
};

export default DraftSlot;
