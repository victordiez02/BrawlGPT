import { useDroppable } from "@dnd-kit/core";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Donde se suelta un pick para quitarlo. */
export const TRASH_ID = "trash";

/** Al pulsarlo reinicia el draft; al soltar un pick encima, lo quita. */
const ResetButton = ({ onReset }: { onReset: () => void }) => {
  const { t } = useTranslation();
  const { setNodeRef, isOver, active } = useDroppable({ id: TRASH_ID });
  const isDragging = active !== null;

  return (
    <Button
      ref={setNodeRef}
      onClick={onReset}
      title={t("reset")}
      className={cn(
        isDragging && "border-dashed border-destructive text-destructive",
        isOver && "scale-125 !bg-destructive !text-white ring-[3px] ring-white",
      )}
    >
      <Trash2 />
      <span className="lg:sr-only 2xl:not-sr-only">{t("reset")}</span>
    </Button>
  );
};

export default ResetButton;
