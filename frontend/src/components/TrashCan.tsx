import type { RefCallback } from "react";
import { useDrop } from "react-dnd";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { DRAG_TYPE, type DragItem } from "./DraftSlot";

interface TrashCanProps {
  onReset: () => void;
  onRemove: (turn: number) => void;
}

/** Al pulsarla reinicia el draft; al soltar un pick encima, lo quita. */
const TrashCan = ({ onReset, onRemove }: TrashCanProps) => {
  const { t } = useTranslation();
  const [{ isOver, isDragging }, drop] = useDrop({
    accept: DRAG_TYPE,
    drop: (item: DragItem) => onRemove(item.turn),
    // `canDrop` es cierto mientras se arrastra cualquier pick.
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      isDragging: monitor.canDrop(),
    }),
  });

  return (
    <button
      ref={drop as unknown as RefCallback<HTMLButtonElement>}
      type="button"
      onClick={onReset}
      title={t("reset")}
      className={cn(
        "rounded-full p-3 transition-all duration-300 hover:scale-110 hover:bg-destructive/20",
        isDragging && "scale-110 animate-pulse-soft bg-destructive/20",
        isOver && "-rotate-12",
      )}
    >
      <img
        src="/resources/trashIcon.png"
        alt={t("reset")}
        className="h-12 w-12 drop-shadow"
      />
    </button>
  );
};

export default TrashCan;
