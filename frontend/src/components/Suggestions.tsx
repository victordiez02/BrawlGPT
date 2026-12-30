import { useTranslation } from "react-i18next";
import { Check, Loader2, Sparkles, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { SuggestionsState } from "@/hooks/useSuggestions";
import type { Suggestion } from "@/lib/api";
import { PHASE_TURNS, type Picks } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";

interface SuggestionsProps {
  state: SuggestionsState;
  /** Fase que se puede pedir ahora, o 0 si ninguna. */
  phase: number;
  picks: Picks;
  /** Por qué no se puede pedir una recomendación. */
  hint: string;
  onRequest: () => void;
  onApply: (suggestion: Suggestion) => void;
}

/** Panel de la IA: el botón para pedir recomendaciones y su resultado. */
const Suggestions = ({
  state,
  phase,
  picks,
  hint,
  onRequest,
  onApply,
}: SuggestionsProps) => {
  const { t } = useTranslation();
  const isLoading = state.status === "loading";

  return (
    <section
      aria-label={t("ai_recommendations")}
      className="panel flex min-h-0 flex-col"
    >
      <div className="space-y-3 border-b p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg">{t("ai_recommendations")}</h2>
          <ol className="flex gap-1">
            {PHASE_TURNS.map((turns, i) => (
              <li
                key={i}
                title={t("phase_label", { number: i + 1 })}
                aria-current={phase === i + 1 ? "step" : undefined}
                className={cn(
                  "h-2 w-6 -skew-x-12 rounded-sm bg-muted transition-colors",
                  turns.every((turn) => picks[turn]) && "bg-primary/45",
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
        <Button
          onClick={onRequest}
          disabled={phase === 0 || isLoading}
          variant="primary"
          size="lg"
          className="w-full"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {isLoading
            ? t("analyzing")
            : t(phase ? `recommend_phase_${phase}` : "recommend")}
        </Button>
        {phase === 0 && (
          <p className="text-center text-sm text-muted-foreground">{hint}</p>
        )}
      </div>

      <div
        aria-live="polite"
        aria-busy={isLoading}
        className="min-h-0 p-4 lg:overflow-y-auto"
      >
        {state.status === "idle" && (
          <p className="text-sm text-muted-foreground">{t("ai_idle")}</p>
        )}
        {state.status === "loading" && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        )}
        {state.status === "error" && (
          <p className="flex gap-2.5 text-sm">
            <TriangleAlert className="size-5 shrink-0 text-destructive" />
            {state.message.includes("429")
              ? t("daily_limit_error")
              : t("recommendation_error")}
          </p>
        )}
        {state.status === "ready" && (
          <>
            <p className="mb-3 text-sm text-muted-foreground">
              {t("apply_hint", { phase: state.phase })}
            </p>
            {/* En móvil se pasan de lado, para no alejar la lista de brawlers. */}
            <ol className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:p-0">
              {state.suggestions.map((suggestion, rank) => (
                <motion.li
                  key={rank}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: rank * 0.07, duration: 0.35 }}
                  className="flex w-[85%] shrink-0 snap-center sm:w-80 lg:w-auto"
                >
                  <SuggestionCard
                    rank={rank}
                    suggestion={suggestion}
                    isApplied={PHASE_TURNS[state.phase - 1].every(
                      (turn, i) => picks[turn] === suggestion.brawlers[i],
                    )}
                    onClick={() => onApply(suggestion)}
                  />
                </motion.li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
};

const MEDALS = [
  "bg-amber-400 text-amber-950",
  "bg-slate-300 text-slate-900",
  "bg-orange-400 text-orange-950",
];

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
        "w-full space-y-3 rounded-xl border p-3 text-left transition hover:border-highlight hover:bg-muted/60",
        isApplied && "border-highlight bg-primary/10",
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative flex shrink-0 gap-1.5">
          {brawlers.map((brawler) => (
            <img
              key={brawler.name}
              src={brawler.image}
              alt=""
              onError={showPlaceholder}
              className="size-12 rounded-lg object-cover"
            />
          ))}
          <span
            className={cn(
              "absolute -left-1.5 -top-1.5 flex size-5 items-center justify-center rounded-md text-xs font-bold",
              MEDALS[rank] ?? "bg-muted text-muted-foreground",
            )}
          >
            {isApplied ? <Check className="size-3.5" /> : rank + 1}
          </span>
        </div>
        <p className="min-w-0 flex-1 font-display leading-tight">
          {brawlers.map((brawler) => brawler.name).join(" + ")}
        </p>
        <p className="text-right">
          <span className="block font-display text-xl leading-none">
            {probability}%
          </span>
          <span className="text-xs text-muted-foreground">{t("win_rate")}</span>
        </p>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${probability}%` }}
          transition={{ delay: 0.2 + rank * 0.07, duration: 0.7 }}
          className="h-full rounded-full bg-primary"
        />
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {i18n.language === "es" ? suggestion.es : suggestion.en}
      </p>
    </button>
  );
};

export default Suggestions;
