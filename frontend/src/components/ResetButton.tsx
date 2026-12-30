import type { RefCallback } from "react";
import { useDrop } from "react-dnd";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DRAG_TYPE, type DragItem } from "./DraftSlot";

interface ResetButtonProps {
  onReset: () => void;
  onRemove: (turn: number) => void;
}

/** Al pulsarlo reinicia el draft; al soltar un pick encima, lo quita. */
const ResetButton = ({ onReset, onRemove }: ResetButtonProps) => {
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
    <Button
      ref={drop as unknown as RefCallback<HTMLButtonElement>}
      onClick={onReset}
      title={t("reset")}
      className={cn(
        isDragging && "border-dashed border-destructive text-destructive",
        isOver && "scale-110 bg-destructive/15",
      )}
    >
      <Trash2 />
      <span className="lg:sr-only 2xl:not-sr-only">{t("reset")}</span>
    </Button>
  );
};

export default ResetButton;
