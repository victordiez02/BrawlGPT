import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Award,
  ChevronDown,
  ChevronUp,
  Crown,
  Info,
  Loader2,
  type LucideIcon,
  Medal,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { SuggestionsState } from "@/hooks/useSuggestions";
import type { Suggestion } from "@/lib/api";
import { showPlaceholder } from "@/lib/images";
import PanelHeader from "./PanelHeader";

interface SuggestionsProps {
  state: SuggestionsState;
  /** Devuelve si se ha podido aplicar al draft. */
  onApply: (suggestion: Suggestion) => boolean;
}

/** Panel con las recomendaciones de la IA, su carga o su error. */
const Suggestions = ({ state, onApply }: SuggestionsProps) => {
  const { t } = useTranslation();

  switch (state.status) {
    case "idle":
      return null;
    case "loading":
      return (
        <StatusPanel
          icon={<Loader2 size={42} className="animate-spin text-accent" />}
          title={t("generating_ai_recommendation")}
          text={t("this_might_take_a_moment")}
        />
      );
    case "error":
      return (
        <StatusPanel
          icon={<TriangleAlert size={42} className="text-destructive" />}
          title={
            state.message.includes("429")
              ? t("daily_limit_error")
              : t("error_generating_recommendation")
          }
          text={state.message}
        />
      );
    case "ready":
      return (
        <SuggestionList
          phase={state.phase}
          suggestions={state.suggestions}
          onApply={onApply}
        />
      );
  }
};

interface StatusPanelProps {
  icon: ReactNode;
  title: string;
  text: string;
}

const StatusPanel = ({ icon, title, text }: StatusPanelProps) => (
  <div
    role="status"
    className="glass-panel my-6 flex animate-fade-in flex-col items-center p-8 text-center"
  >
    <div className="mb-4 rounded-full border-[3px] border-foreground bg-card p-5 shadow-pop">
      {icon}
    </div>
    <h3 className="mb-1 font-brawl text-2xl uppercase">{title}</h3>
    <p className="max-w-md text-sm opacity-80">{text}</p>
  </div>
);

interface SuggestionListProps {
  phase: number;
  suggestions: Suggestion[];
  onApply: (suggestion: Suggestion) => boolean;
}

const SuggestionList = ({
  phase,
  suggestions,
  onApply,
}: SuggestionListProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="glass-panel my-6 animate-fade-in overflow-hidden"
    >
      <PanelHeader
        icon={Sparkles}
        title={t("ai_recommendations")}
        subtitle={t("phase_top", { phase, total: suggestions.length })}
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label={t("toggle_recommendations")}
          >
            {isOpen ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </CollapsibleTrigger>
      </PanelHeader>

      <CollapsibleContent className="grid gap-4 p-5">
        {suggestions.map((suggestion, index) => (
          <SuggestionCard
            key={index}
            rank={index}
            suggestion={suggestion}
            onClick={() => onApply(suggestion) && setIsOpen(false)}
          />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
};

interface Rank {
  icon?: LucideIcon;
  colors: string;
}

const PODIUM: Rank[] = [
  { icon: Crown, colors: "from-yellow-300 to-amber-500 text-amber-950" },
  { icon: Medal, colors: "from-slate-200 to-slate-400 text-slate-900" },
  { icon: Award, colors: "from-orange-300 to-amber-700 text-amber-950" },
];
const NO_PODIUM: Rank = { colors: "from-zinc-300 to-zinc-400 text-zinc-900" };

const TIERS = [
  { min: 85, label: "S", colors: "from-emerald-400 to-green-600" },
  { min: 70, label: "A", colors: "from-teal-400 to-emerald-500" },
  { min: 60, label: "B", colors: "from-sky-400 to-blue-600" },
  { min: 50, label: "C", colors: "from-amber-400 to-yellow-500" },
  { min: 0, label: "D", colors: "from-orange-400 to-red-500" },
];

interface SuggestionCardProps {
  rank: number;
  suggestion: Suggestion;
  onClick: () => void;
}

const SuggestionCard = ({ rank, suggestion, onClick }: SuggestionCardProps) => {
  const { t, i18n } = useTranslation();
  const { icon: Icon, colors } = PODIUM[rank] ?? NO_PODIUM;
  const { brawlers, probability } = suggestion;
  const tier = TIERS.find(({ min }) => probability >= min)!;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ animationDelay: `${rank * 90}ms` }}
      className="group relative flex w-full animate-comic-pop flex-col gap-4 overflow-hidden rounded-2xl border-[3px] border-foreground bg-card p-4 pl-6 text-left shadow-sticker transition-all duration-200 hover:-translate-y-1 hover:shadow-pop focus-visible:ring-4 focus-visible:ring-ring md:flex-row"
    >
      <div
        className={`absolute inset-y-0 left-0 w-2 bg-gradient-to-b ${colors}`}
      />

      <div className="md:w-2/5">
        <h4 className="mb-3 flex items-center gap-2 text-lg uppercase">
          <span
            className={`flex items-center gap-1 rounded-lg border-[3px] border-foreground bg-gradient-to-br px-2.5 py-1 text-sm shadow-sticker-sm ${colors}`}
          >
            {Icon && <Icon size={16} />}#{rank + 1}
          </span>
          {t(brawlers.length === 1 ? "best_pick" : "best_combination")}
        </h4>
        <div className="flex flex-wrap justify-center gap-4 md:justify-start">
          {brawlers.map((brawler) => (
            <div key={brawler.name} className="flex flex-col items-center">
              <div
                className={`h-24 w-24 rounded-full border-[3px] border-foreground bg-gradient-to-br p-[3px] shadow-sticker-sm transition-transform duration-200 group-hover:scale-105 ${colors}`}
              >
                <img
                  src={brawler.image}
                  alt=""
                  className="h-full w-full rounded-full bg-card object-cover"
                  onError={showPlaceholder}
                />
              </div>
              <span className="mt-1.5 max-w-24 truncate rounded-md border-2 border-foreground bg-background/80 px-2 py-0.5 font-brawl text-xs uppercase">
                {brawler.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="flex items-center gap-3 rounded-xl border-2 border-foreground bg-background/70 p-3 font-brawl">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[3px] border-foreground bg-gradient-to-br text-2xl text-white shadow-sticker-sm ${tier.colors}`}
          >
            {tier.label}
          </span>
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                {t("win_rate")}
              </span>
              <span>{probability}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-muted">
              <div
                className={`h-full bg-gradient-to-r ${tier.colors}`}
                style={{ width: `${probability}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border-2 border-foreground bg-accent/10 p-3">
          <Info size={18} className="mt-0.5 shrink-0 text-accent" />
          <p className="text-sm leading-relaxed">
            {i18n.language === "es" ? suggestion.es : suggestion.en}
          </p>
        </div>
      </div>
    </button>
  );
};

export default Suggestions;
