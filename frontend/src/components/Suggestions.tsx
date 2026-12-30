import { useTranslation } from "react-i18next";
import { Check, Sparkles, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useReaction } from "@/hooks/useReaction";
import type { SuggestionsState } from "@/hooks/useSuggestions";
import { useThinkingSteps } from "@/hooks/useThinkingSteps";
import type { Suggestion } from "@/lib/api";
import type { Brawler } from "@/lib/brawlers";
import { plugTraces } from "@/lib/circuits";
import {
  PHASE_TURNS,
  type Picks,
  type Team,
  type TurnStatus,
} from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import type { GameMap } from "@/lib/maps";
import { cn } from "@/lib/utils";
import AiAvatar from "./AiAvatar";
import AiThinking from "./AiThinking";
import CircuitField from "./CircuitField";
import TurnMessage from "./TurnMessage";
import TurnTrack from "./TurnTrack";

interface SuggestionsProps {
  state: SuggestionsState;
  status: TurnStatus;
  map: GameMap;
  picks: Picks;
  firstPick: Team;
  onRequest: () => void;
  onRemove: (turn: number) => void;
  /** La opción que se está mirando, para enseñarla en el draft. */
  onPreview: (brawlers: Brawler[] | null) => void;
  /** La reacción de la calavera, que también provoca lo que pasa en el draft. */
  reaction: ReturnType<typeof useReaction>;
  /** Devuelve si ha cambiado algún pick del draft. */
  onApply: (suggestion: Suggestion) => boolean;
}

/** La columna de la IA: cuándo se le puede preguntar y lo que recomienda. */
const Suggestions = ({
  state,
  status,
  map,
  picks,
  firstPick,
  onRequest,
  onRemove,
  onPreview,
  reaction,
  onApply,
}: SuggestionsProps) => {
  const { t } = useTranslation();
  const { steps, current } = useThinkingSteps(state, map);
  const isLoading = state.status === "loading";
  const isAskable = status.kind === "ready";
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
  /** Los picks de un turno, escritos: "el pick 1" o "los picks 2 y 3". */
  const turnPicks = (phase: number) => {
    const [first, second] = PHASE_TURNS[phase - 1].map((turn) => turn + 1);
    return second
      ? t("picks_two", { first, second })
      : t("picks_one", { pick: first });
  };

  const button = (
    <Button
      onClick={onRequest}
      disabled={!isAskable}
      variant="primary"
      size="lg"
      className={cn(
        "w-full whitespace-nowrap px-2 text-base sm:text-lg [&_svg]:size-5",
        isCompact && "h-10 text-sm sm:text-sm [&_svg]:size-4",
      )}
    >
      <Sparkles />
      {t(isAskable ? `recommend_phase_${status.phase}` : "recommend")}
    </Button>
  );

  return (
    <section
      aria-label={t("ai_recommendations")}
      className={cn(
        "panel relative z-20 flex min-h-0 flex-col !overflow-visible !border-ai/70 transition-shadow duration-500 lg:h-full",
        isLoading
          ? "!shadow-[0_0_0_3px_hsl(var(--ai)),0_0_40px_hsl(var(--ai)/0.6)]"
          : "!shadow-[0_0_28px_hsl(var(--ai)/0.3),0_5px_0_hsl(var(--ink)/0.55)]",
      )}
    >
      {/* Por encima de la onda que lanza la calavera al pensar. */}
      <div
        className={cn(
          "bar relative z-10 rounded-t-[9px] px-4",
          isCompact ? "py-1.5" : "py-3",
        )}
      >
        <h2 className={cn("text-center", isCompact ? "text-lg" : "text-xl")}>
          {state.status === "ready"
            ? t("options_for", { picks: turnPicks(state.phase) })
            : t("ai_recommendations")}
        </h2>
      </div>

      <div
        aria-live="polite"
        aria-busy={isLoading}
        className="flex min-h-0 flex-1 flex-col"
      >
        {/* La calavera es siempre la misma: cambia de tamaño y de sitio. Su
            hueco es fijo, para que no se mueva con lo que haya debajo. */}
        <div
          className={cn(
            "relative flex shrink-0 items-center gap-3 px-4",
            isCompact
              ? "py-1.5"
              : "h-44 flex-col justify-center lg:h-[clamp(9rem,26dvh,17rem)]",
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
              // Solo se desliza al apartarse o volver al centro.
              layoutDependency={isCompact}
              transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
              className={cn(
                "relative shrink-0",
                isCompact
                  ? "size-12"
                  : "size-28 lg:size-[clamp(7rem,21dvh,12rem)]",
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
          {isCompact && <div className="min-w-0 flex-1">{button}</div>}
        </div>

        <div className="flex min-h-0 flex-1 flex-col rounded-b-[9px] lg:overflow-y-auto">
          {/* Con las opciones delante, el orden de turnos ya se ve en el draft y
              aquí solo les quitaría sitio. */}
          {!isCompact && (
            <div className="shrink-0 px-4 pb-3 pt-1">
              <TurnTrack
                picks={picks}
                firstPick={firstPick}
                current={status.phase}
                isAskable={isAskable}
                isThinking={isLoading}
              />
            </div>
          )}

          {state.status === "error" && (
            <p className="mx-4 mb-3 flex shrink-0 gap-2.5 rounded-md bg-muted p-3 text-sm">
              <TriangleAlert className="size-5 shrink-0 text-destructive" />
              {state.message.includes("429")
                ? t("daily_limit_error")
                : t("recommendation_error")}
            </p>
          )}

          {state.status === "loading" ? (
            <div className="shrink-0 px-4 pb-4">
              <h3 className="mb-2 text-center text-lg">
                {t("thinking_about", { picks: turnPicks(state.phase) })}
              </h3>
              <AiThinking steps={steps} current={current} />
            </div>
          ) : (
            // Con las opciones delante, solo hace falta explicar un bloqueo.
            !(isCompact && isAskable) && (
              // En móvil, con un alto mínimo: así no salta la lista de abajo.
              <div
                className={cn(
                  "shrink-0 px-4 pb-4",
                  !isCompact && "min-h-40 lg:min-h-0",
                )}
              >
                <TurnMessage
                  status={status}
                  picks={picks}
                  firstPick={firstPick}
                  onRemove={onRemove}
                />
              </div>
            )
          )}

          {/* Pegado abajo, para que tampoco se mueva. */}
          {(state.status === "idle" || state.status === "error") && (
            <div className="mt-auto shrink-0 px-4 pb-4">{button}</div>
          )}

          {state.status === "ready" && (
            <div className="shrink-0 border-t-[3px] bg-muted/50">
              {/* En móvil se pasan de lado, para no alejar la lista de brawlers. */}
              <ol className="flex snap-x snap-mandatory gap-3 overflow-x-auto p-3 lg:snap-none lg:flex-col lg:gap-1.5 lg:overflow-visible lg:p-2">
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
                      onPreview={onPreview}
                    />
                  </motion.li>
                ))}
              </ol>
            </div>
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
  onPreview: (brawlers: Brawler[] | null) => void;
}

const SuggestionCard = ({
  rank,
  suggestion,
  isApplied,
  onClick,
  onPreview,
}: SuggestionCardProps) => {
  const { t, i18n } = useTranslation();
  const { brawlers, probability } = suggestion;

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={() => onPreview(brawlers)}
      onPointerLeave={() => onPreview(null)}
      onFocus={() => onPreview(brawlers)}
      onBlur={() => onPreview(null)}
      aria-pressed={isApplied}
      className={cn(
        "relative flex w-full gap-2.5 overflow-hidden rounded-lg border-[3px] bg-muted px-2 pb-1.5 pt-1 text-left transition hover:border-ai hover:brightness-110",
        isApplied && "!border-[#5dff3b]",
      )}
    >
      <span className="flex shrink-0 flex-col justify-center gap-0.5">
        {brawlers.map((brawler) => (
          <img
            key={brawler.name}
            src={brawler.image}
            alt=""
            onError={showPlaceholder}
            className={cn(
              "rounded-md border-2 object-cover",
              brawlers.length > 1 ? "size-9" : "size-14",
            )}
          />
        ))}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "game-text flex size-6 shrink-0 items-center justify-center rounded border-2 text-sm",
              MEDALS[rank] ?? "bg-steel",
            )}
          >
            {rank + 1}
          </span>
          <span className="game-text min-w-0 flex-1 py-1 text-base">
            {brawlers.map((brawler) => brawler.name).join(" + ")}
          </span>
          {isApplied && (
            <Check className="size-4 shrink-0 text-[#5dff3b]" strokeWidth={4} />
          )}
          <span className="shrink-0 text-[0.65rem] text-muted-foreground max-sm:sr-only">
            {t("win_rate")}
          </span>
          <span className="game-text shrink-0 text-xl">{probability}%</span>
        </span>
        <span className="text-[0.8125rem] leading-tight text-muted-foreground">
          {i18n.language === "es" ? suggestion.es : suggestion.en}
        </span>
      </span>
      <motion.span
        aria-hidden
        initial={{ width: 0 }}
        animate={{ width: `${probability}%` }}
        transition={{ delay: 0.3 + rank * 0.13, duration: 0.8 }}
        className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#36b81f] to-[#8dff5c]"
      />
    </button>
  );
};

export default Suggestions;
