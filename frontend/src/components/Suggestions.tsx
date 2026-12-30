import { useTranslation } from "react-i18next";
import { Check, Sparkles, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useReaction } from "@/hooks/useReaction";
import type { SuggestionsState } from "@/hooks/useSuggestions";
import { useThinkingSteps } from "@/hooks/useThinkingSteps";
import type { Suggestion } from "@/lib/api";
import type { Brawler } from "@/lib/brawlers";
import { plugTraces } from "@/lib/circuits";
import { PHASE_TURNS, type Picks } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import type { GameMap } from "@/lib/maps";
import { cn } from "@/lib/utils";
import AiAvatar from "./AiAvatar";
import AiThinking from "./AiThinking";
import CircuitField from "./CircuitField";

interface SuggestionsProps {
  state: SuggestionsState;
  /** Fase que se puede pedir ahora, o 0 si ninguna. */
  phase: number;
  map: GameMap;
  picks: Picks;
  bans: Brawler[];
  /** Por qué no se puede pedir una recomendación. */
  hint: string;
  onRequest: () => void;
  /** La reacción de la calavera, que también provoca lo que pasa en el draft. */
  reaction: ReturnType<typeof useReaction>;
  /** Devuelve si ha cambiado algún pick del draft. */
  onApply: (suggestion: Suggestion) => boolean;
}

/** Panel de la IA: el botón para pedir recomendaciones y su resultado. */
const Suggestions = ({
  state,
  phase,
  map,
  picks,
  bans,
  hint,
  onRequest,
  reaction,
  onApply,
}: SuggestionsProps) => {
  const { t } = useTranslation();
  const { steps, current } = useThinkingSteps(state, map, picks, bans);
  const isLoading = state.status === "loading";
  const apply = (suggestion: Suggestion) => {
    if (onApply(suggestion)) reaction.react("happy");
  };
  // Con los picks delante, la calavera se hace a un lado para dejarles sitio.
  const isCompact = state.status === "ready";
  const calm = { idle: "idle", error: "worried", ready: "found" } as const;
  const mood =
    state.status === "loading"
      ? steps[current].mood
      : (reaction.mood ?? calm[state.status]);

  return (
    <section
      aria-label={t("ai_recommendations")}
      className={cn(
        "panel relative z-20 flex min-h-0 flex-col overflow-visible transition-shadow duration-500",
        isLoading &&
          "!shadow-[0_0_0_3px_hsl(var(--ai)),0_0_40px_hsl(var(--ai)/0.6)]",
      )}
    >
      {/* Por encima de la onda que lanza la calavera al pensar. */}
      <div className="bar relative z-10 flex items-center justify-between gap-3 rounded-t-[9px] px-4 py-3">
        <h2 className="text-lg">{t("ai_recommendations")}</h2>
        <ol className="flex gap-1">
          {PHASE_TURNS.map((turns, i) => (
            <li
              key={i}
              title={t("phase_label", { number: i + 1 })}
              aria-current={phase === i + 1 ? "step" : undefined}
              className={cn(
                "h-3 w-6 -skew-x-12 rounded-sm bg-steel transition-colors",
                turns.every((turn) => picks[turn]) && "bg-[#4bd12c]",
                phase === i + 1 && "bg-primary",
              )}
            >
              <span className="sr-only">
                {t("phase_label", { number: i + 1 })}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div
        aria-live="polite"
        aria-busy={isLoading}
        className="flex min-h-0 flex-col"
      >
        {/* La calavera es siempre la misma: cambia de tamaño y de sitio. */}
        <div
          className={cn(
            "relative flex shrink-0 items-center gap-3 p-4",
            !isCompact && "flex-col",
            // La onda pasa por encima de las opciones y del título.
            (mood === "happy" || mood === "angry") && "z-20",
          )}
        >
          <div
            className={cn(
              "relative flex justify-center",
              !isCompact && "w-full",
            )}
          >
            {!isCompact && (
              <CircuitField
                draw={plugTraces}
                isLong
                isBusy={isLoading}
                isAlert={mood === "angry"}
                className="absolute -left-4 top-0 h-full w-[calc(100%+2rem)]"
              />
            )}
            <motion.div
              layout
              transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
              className={cn(
                "relative shrink-0",
                isCompact && "size-20",
                !isCompact && !isLoading && "size-24 lg:size-32",
                isLoading && "size-28 lg:size-36",
              )}
            >
              <AiAvatar
                mood={mood}
                isThinking={isLoading}
                beat={reaction.beat}
                onPoke={() => reaction.react("annoyed")}
                className="size-full"
              />
            </motion.div>
          </div>

          {/* popLayout: lo que se va no estorba a la calavera mientras crece. */}
          <AnimatePresence initial={false} mode="popLayout">
            {!isLoading && (
              <motion.div
                key="controls"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className={cn(
                  "flex flex-col items-center gap-3",
                  isCompact ? "min-w-0 flex-1 gap-2" : "w-full",
                )}
              >
                {state.status === "idle" && (
                  <p className="max-w-xs text-balance text-center text-sm text-muted-foreground">
                    {t("ai_idle")}
                  </p>
                )}
                {state.status === "error" && (
                  <p className="flex gap-2.5 rounded-md bg-muted p-3 text-sm">
                    <TriangleAlert className="size-5 shrink-0 text-destructive" />
                    {state.message.includes("429")
                      ? t("daily_limit_error")
                      : t("recommendation_error")}
                  </p>
                )}
                <Button
                  onClick={onRequest}
                  disabled={phase === 0}
                  variant="primary"
                  size="lg"
                  className={cn(
                    "w-full",
                    isCompact &&
                      "h-11 px-2 text-sm sm:text-base [&_svg]:size-5",
                  )}
                >
                  <Sparkles />
                  {t(phase ? `recommend_phase_${phase}` : "recommend")}
                </Button>
                {state.status === "ready" ? (
                  <p className="text-center text-xs text-muted-foreground">
                    {phase ? t("apply_hint", { phase: state.phase }) : hint}
                  </p>
                ) : (
                  phase === 0 && <p className="text-center text-sm">{hint}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="min-h-0 rounded-b-[9px] px-4 pb-4 empty:hidden lg:overflow-y-auto">
          {isLoading && <AiThinking steps={steps} current={current} />}
          {state.status === "ready" && (
            // En móvil se pasan de lado, para no alejar la lista de brawlers.
            <ol className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
              {state.suggestions.map((suggestion, rank) => (
                <motion.li
                  key={rank}
                  initial={{ opacity: 0, scale: 0.6, rotate: -5 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    bounce: 0.45,
                    duration: 0.6,
                    delay: rank * 0.13,
                  }}
                  className="flex w-[85%] shrink-0 snap-center sm:w-80 lg:w-auto"
                >
                  <SuggestionCard
                    rank={rank}
                    suggestion={suggestion}
                    isApplied={PHASE_TURNS[state.phase - 1].every(
                      (turn, i) => picks[turn] === suggestion.brawlers[i],
                    )}
                    onClick={() => apply(suggestion)}
                  />
                </motion.li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
};

const MEDALS = ["bg-[#ffb800]", "bg-[#a9b7cc]", "bg-[#d9772b]"];

interface SuggestionCardProps {
  rank: number;
  suggestion: Suggestion;
  isApplied: boolean;
  onClick: () => void;
}

const SuggestionCard = ({
  rank,
  suggestion,
  isApplied,
  onClick,
}: SuggestionCardProps) => {
  const { t, i18n } = useTranslation();
  const { brawlers, probability } = suggestion;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isApplied}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-lg border-[3px] bg-muted text-left transition hover:-translate-y-0.5 hover:brightness-110",
        isApplied && "border-[#5dff3b]",
      )}
    >
      <span
        className={cn(
          "flex w-full items-center gap-2 px-2.5 py-1.5",
          MEDALS[rank] ?? "bg-steel",
        )}
      >
        <span className="game-text text-lg">{rank + 1}</span>
        <span className="game-text min-w-0 flex-1 truncate py-1 text-base">
          {brawlers.map((brawler) => brawler.name).join(" + ")}
        </span>
        {isApplied && (
          <Check className="size-5 shrink-0 text-ink" strokeWidth={4} />
        )}
      </span>
      <span className="flex items-center gap-3 p-3">
        <span className="flex shrink-0 gap-1.5">
          {brawlers.map((brawler) => (
            <img
              key={brawler.name}
              src={brawler.image}
              alt=""
              onError={showPlaceholder}
              className="size-14 rounded-md border-2 object-cover"
            />
          ))}
        </span>
        <span className="flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {t("win_rate")}
            </span>
            <span className="game-text text-2xl">{probability}%</span>
          </span>
          <span className="mt-1.5 block h-3 overflow-hidden rounded-sm border-2 bg-ink">
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: `${probability}%` }}
              transition={{ delay: 0.3 + rank * 0.13, duration: 0.8 }}
              className="block h-full bg-gradient-to-b from-[#8dff5c] to-[#36b81f]"
            />
          </span>
        </span>
      </span>
      <span className="px-3 pb-3 text-sm leading-snug text-muted-foreground">
        {i18n.language === "es" ? suggestion.es : suggestion.en}
      </span>
    </button>
  );
};

export default Suggestions;
