import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { buttonTraces } from "@/lib/circuits";
import { cn } from "@/lib/utils";
import CircuitField from "./CircuitField";

interface AskButtonProps {
  /** Los picks que se van a pedir; sin ellos, no se puede preguntar. */
  picks?: string;
  /** Pide que se mire: brilla. */
  isHighlighted: boolean;
  isCompact: boolean;
  onClick: () => void;
}

/** El botón que llama a la IA, el más importante de la pantalla. */
const AskButton = ({
  picks,
  isHighlighted,
  isCompact,
  onClick,
}: AskButtonProps) => {
  const { t } = useTranslation();
  // En compacto, repetir la pregunta no necesita decir otra vez para qué picks.
  const showPicks = picks && (!isCompact || isHighlighted);

  return (
    <div className="relative">
      {isHighlighted && (
        <span
          aria-hidden
          className="absolute inset-0 animate-halo rounded-lg bg-ai blur-lg"
        />
      )}
      <Button
        onClick={onClick}
        disabled={!picks}
        variant="ai"
        className={cn(
          "relative w-full overflow-hidden whitespace-nowrap px-2 [&_svg]:size-full",
          isCompact ? "h-12" : "h-[4.5rem]",
        )}
      >
        {!isCompact && picks && (
          <CircuitField
            draw={buttonTraces}
            width={5}
            className="absolute inset-0"
          />
        )}
        <span
          className={cn(
            "relative flex flex-col items-center",
            isCompact ? "gap-0.5" : "gap-1",
          )}
        >
          <span
            className={isCompact ? "text-base" : "text-xl sm:text-[1.4rem]"}
          >
            {t("recommend")}
          </span>{" "}
          {showPicks && (
            <span className={isCompact ? "text-xs" : "text-sm"}>
              {t("recommend_for", { picks })}
            </span>
          )}
        </span>
      </Button>
    </div>
  );
};

export default AskButton;
