import type { RefCallback } from "react";
import { useDrag, useDrop } from "react-dnd";
import { useTranslation } from "react-i18next";
import { Plus, Sparkles, X } from "lucide-react";
import { motion } from "motion/react";
import { type Brawler, brawlers } from "@/lib/brawlers";
import { LAST_TURN, type Team } from "@/lib/draft";
import { cn } from "@/lib/utils";
import PickTile from "./PickTile";
import { teamStyles } from "./styles";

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
  /** La IA está eligiendo este pick. */
  isThinking: boolean;
  onSelect: () => void;
  onRemove: (turn: number) => void;
  onMove: (from: number, to: number) => void;
}

const DraftSlot = ({
  turn,
  team,
  brawler,
  isNext,
  isThinking,
  onSelect,
  onRemove,
  onMove,
}: DraftSlotProps) => {
  const { t } = useTranslation();
  const isLast = turn === LAST_TURN;

  const [{ isDragging }, drag] = useDrag({
    type: DRAG_TYPE,
    item: { turn } satisfies DragItem,
    canDrag: brawler !== null,
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });
  const [{ isOver }, drop] = useDrop({
    accept: DRAG_TYPE,
    canDrop: (item: DragItem) => item.turn !== turn && (!isLast || !brawler),
    drop: (item) => onMove(item.turn, turn),
    collect: (monitor) => ({ isOver: monitor.isOver() && monitor.canDrop() }),
  });

  return (
    <li className="min-w-0 space-y-1.5 text-center">
      <div
        ref={drop as unknown as RefCallback<HTMLDivElement>}
        className={cn("transition-transform", isOver && "scale-105")}
      >
        {brawler ? (
          <motion.div
            key={brawler.name}
            ref={drag as unknown as RefCallback<HTMLDivElement>}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: isDragging ? 0.4 : 1, scale: 1 }}
            transition={{ type: "spring", bounce: 0.35, duration: 0.45 }}
            className="group relative cursor-grab active:cursor-grabbing"
          >
            <PickTile brawler={brawler} team={team} />
            <button
              type="button"
              onClick={() => onRemove(turn)}
              aria-label={t("remove_pick", { name: brawler.name })}
              className="absolute -right-1 -top-1.5 rounded-full border-2 bg-white p-1 text-ink transition focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        ) : (
          <button
            type="button"
            onClick={onSelect}
            disabled={isLast}
            className={cn(
              "tile flex aspect-[6/5] w-full items-center justify-center transition",
              teamStyles[team].slot,
              !isLast && "hover:brightness-125",
              isNext && "border-primary",
              isThinking && "border-ai shadow-[0_0_24px_hsl(var(--ai))]",
            )}
          >
            {isThinking && <Reel turn={turn} />}
            {isNext && !isThinking && (
              <span className="absolute -inset-x-3 inset-y-0 animate-pulse bg-primary/20" />
            )}
            <span
              className={cn(
                "game-text relative flex flex-col items-center gap-1.5 text-sm sm:text-base",
                isThinking && "hidden",
              )}
            >
              {isLast ? (
                <Sparkles className="size-5" />
              ) : (
                <Plus className={cn("size-5", !isNext && "opacity-40")} />
              )}
              {isLast ? t("ai_pick") : isNext && t("select")}
            </span>
          </button>
        )}
      </div>
      <p className="text-sm text-white">
        {t("pick_label", { number: turn + 1 })}
      </p>
    </li>
  );
};

/** Retratos girando, como una tragaperras, mientras la IA decide. */
const Reel = ({ turn }: { turn: number }) => {
  const pool = brawlers.filter((_, i) => i % 11 === turn).slice(0, 8);
  return (
    <span className="absolute -inset-x-3 inset-y-0 animate-reel blur-[1px]">
      {[...pool, pool[0]].map((brawler, i) => (
        <img
          key={i}
          src={brawler.image}
          alt=""
          className="size-full object-cover"
        />
      ))}
    </span>
  );
};

export default DraftSlot;
