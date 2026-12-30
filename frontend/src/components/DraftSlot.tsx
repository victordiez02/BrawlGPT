import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useTranslation } from "react-i18next";
import { Plus, Sparkle, Sparkles, X } from "lucide-react";
import { motion } from "motion/react";
import { type Brawler, brawlers } from "@/lib/brawlers";
import { LAST_TURN, type Team } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import PickTile from "./PickTile";
import { teamStyles } from "./styles";

interface DraftSlotProps {
  turn: number;
  team: Team;
  brawler: Brawler | null;
  /** Es el siguiente pick que toca. */
  isNext: boolean;
  /** La IA lo puede recomendar ahora: se pinta de morado. */
  isTarget: boolean;
  /** Habría que haberlo rellenado ya. */
  isMissing: boolean;
  /** Lo que habría aquí con la opción de la IA que se está mirando. */
  preview?: Brawler;
  /** La IA está eligiendo este pick. */
  isThinking: boolean;
  /** Lo acaba de poner la IA. */
  isFromAi: boolean;
  onSelect: () => void;
  onRemove: (turn: number) => void;
}

const DraftSlot = ({
  turn,
  team,
  brawler,
  isNext,
  isTarget,
  isMissing,
  preview,
  isThinking,
  isFromAi,
  onSelect,
  onRemove,
}: DraftSlotProps) => {
  const { t } = useTranslation();
  const isLast = turn === LAST_TURN;

  const {
    setNodeRef: dragRef,
    listeners,
    isDragging,
  } = useDraggable({
    id: `pick-${turn}`,
    data: { turn },
    disabled: !brawler,
  });
  const {
    setNodeRef: dropRef,
    isOver,
    active,
  } = useDroppable({
    id: `slot-${turn}`,
    data: { turn },
    // Con el último ya puesto, soltar otro encima lo movería de sitio.
    disabled: isLast && brawler !== null,
  });
  const isDropTarget = isOver && active?.data.current?.turn !== turn;

  return (
    <li className="min-w-0 space-y-1 text-center">
      <div
        ref={dropRef}
        data-slot={turn}
        className={cn(
          "relative rounded-md transition-transform",
          isDropTarget && "scale-105 ring-[3px] ring-white",
        )}
      >
        {brawler ? (
          <motion.div
            key={brawler.name}
            ref={dragRef}
            {...listeners}
            // Los tuyos entran con un rebote; los de la IA, escaneados.
            initial={
              isFromAi ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7 }
            }
            animate={{
              opacity: isDragging ? 0.3 : 1,
              scale: isFromAi ? [1, 1.08, 1] : 1,
            }}
            transition={
              isFromAi
                ? { delay: LANDED, duration: 0.35 }
                : { type: "spring", bounce: 0.35, duration: 0.45 }
            }
            // Sin menú ni selección al dejar el dedo puesto para arrastrar.
            className="group relative cursor-grab touch-manipulation select-none [-webkit-touch-callout:none]"
          >
            <PickTile brawler={brawler} team={team} />
            {isFromAi && <AiReveal />}
            <button
              type="button"
              onClick={() => onRemove(turn)}
              aria-label={t("remove_pick", { name: brawler.name })}
              className={cn(
                "absolute -right-1 -top-1.5 rounded-full border-2 bg-white p-1 text-ink transition focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0",
                active && "invisible",
              )}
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
              "tile flex aspect-[6/5] w-full items-center justify-center transition short:aspect-[3/2]",
              teamStyles[team].slot,
              !isLast && "hover:brightness-125",
              isNext && "border-primary",
              isMissing &&
                "border-dashed !border-primary bg-[repeating-linear-gradient(135deg,hsl(var(--primary)/0.28)_0_7px,hsl(var(--ink)/0.65)_7px_14px)]",
              isTarget &&
                "!border-ai !bg-[hsl(var(--glow)/0.8)] !shadow-[0_0_0_3px_hsl(var(--ink)),0_0_22px_3px_hsl(var(--ai)/0.85)]",
            )}
          >
            {isThinking && <Reel turn={turn} />}
            {isNext && !isThinking && (
              <span
                className={cn(
                  "absolute -inset-x-3 inset-y-0 animate-pulse",
                  isTarget ? "bg-ai/25" : "bg-primary/20",
                )}
              />
            )}
            <span
              className={cn(
                "game-text relative flex flex-col items-center gap-1.5 text-sm sm:text-base lg:text-xs xl:text-base",
                isThinking && "hidden",
              )}
            >
              {isMissing ? (
                <span className="game-text text-3xl !text-primary xl:text-4xl">
                  ?
                </span>
              ) : isLast || (isTarget && !isNext) ? (
                <Sparkles className="size-5" />
              ) : (
                <Plus className={cn("size-5", !isNext && "opacity-40")} />
              )}
              {isLast
                ? t("ai_pick")
                : isNext
                  ? t("select")
                  : isMissing && t("missing_slot")}
            </span>
          </button>
        )}
        {isTarget && (
          <span
            title={t("ai_slot")}
            className="pointer-events-none absolute -left-1.5 -top-2.5 z-10 flex items-center gap-1 rounded-md border-2 bg-ai px-1.5 py-0.5 text-xs text-ink"
          >
            <Sparkles className="size-3" />
            {t("ai_badge")}
          </span>
        )}
        {preview && preview !== brawler && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 animate-in fade-in-0"
          >
            <span className="tile absolute inset-0 !border-ai !shadow-[0_0_22px_3px_hsl(var(--ai))]">
              <img src={preview.image} alt="" onError={showPlaceholder} />
              <span className="absolute -inset-x-2 inset-y-0 bg-[hsl(var(--glow)/0.35)]" />
              <span className="game-text absolute -inset-x-2 bottom-0 truncate px-4 py-1.5 text-sm sm:text-lg">
                {preview.name}
              </span>
            </span>
          </span>
        )}
      </div>
      <p className="text-sm text-white">
        {t("pick_label", { number: turn + 1 })}
      </p>
    </li>
  );
};

const SCAN = { duration: 0.8, delay: 0.1, ease: "easeInOut" as const };
/** Cuándo acaba de recorrer la casilla. */
const LANDED = SCAN.delay + SCAN.duration;
const SPARKS = [
  "-left-2 -top-2 size-6",
  "-right-3 top-1/4 size-5",
  "-bottom-2 left-1/4 size-4",
];

/**
 * Una línea de la IA recorre la casilla descubriendo el retrato y, al llegar
 * abajo, la casilla da un fogonazo con destellos.
 */
const AiReveal = () => (
  <span aria-hidden className="pointer-events-none absolute inset-0">
    {/* El halo va aparte, para que no lo recorte la casilla. */}
    <motion.span
      initial={{ opacity: 0, scale: 1 }}
      animate={{ opacity: [0, 1, 0], scale: [1, 1.08, 1.2] }}
      transition={{ delay: LANDED, duration: 0.6 }}
      className="absolute inset-0 -skew-x-6 rounded-md border-[3px] border-ai shadow-[0_0_24px_4px_hsl(var(--ai))]"
    />
    <span className="absolute inset-0 -skew-x-6 overflow-hidden rounded-md">
      <motion.span
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={{ clipPath: "inset(100% 0% 0% 0%)" }}
        transition={SCAN}
        className="absolute inset-0 bg-muted"
      />
      {/* La línea y su estela. */}
      <motion.span
        initial={{ top: "0%", opacity: 1 }}
        animate={{ top: "100%", opacity: [1, 1, 0] }}
        transition={SCAN}
        className="absolute inset-x-0"
      >
        <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-ai/70 to-transparent" />
        <span className="absolute inset-x-0 -top-0.5 h-1 bg-white shadow-[0_0_16px_6px_hsl(var(--ai))]" />
      </motion.span>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.45, 0] }}
        transition={{ delay: LANDED, duration: 0.4 }}
        className="absolute inset-0 bg-ai"
      />
      <motion.span
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: LANDED + 0.2, duration: 0.8 }}
        className="absolute inset-0 rounded-md border-[3px] border-ai shadow-[inset_0_0_18px_hsl(var(--ai))]"
      />
    </span>
    {SPARKS.map((position, i) => (
      <motion.span
        key={position}
        initial={{ scale: 0, rotate: 0 }}
        animate={{ scale: [0, 1.2, 0], rotate: 90 }}
        transition={{ delay: LANDED + i * 0.08, duration: 0.6 }}
        className={cn("absolute", position)}
      >
        <Sparkle className="size-full fill-ai text-white" />
      </motion.span>
    ))}
  </span>
);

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
