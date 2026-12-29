import { type ReactNode, useRef, useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useTranslation } from "react-i18next";
import {
  Ban,
  Flag,
  Info,
  type LucideIcon,
  Map as MapIcon,
  Shield,
  Swords,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSuggestions } from "@/hooks/useSuggestions";
import type { Suggestion } from "@/lib/api";
import type { Brawler } from "@/lib/brawlers";
import {
  EMPTY_PICKS,
  getPhase,
  getSkippedTurns,
  getTeamTurns,
  LAST_TURN,
  MAX_BANS,
  PHASE_TURNS,
  type Picks,
  placePicks,
  type Team,
  TEAMS,
} from "@/lib/draft";
import type { GameMap } from "@/lib/maps";
import { cn } from "@/lib/utils";
import Bans from "./Bans";
import BrawlerGrid from "./BrawlerGrid";
import DraftCompletionDialog from "./DraftCompletionDialog";
import DraftTeam from "./DraftTeam";
import PanelHeader from "./PanelHeader";
import SelectedMap from "./SelectedMap";
import Suggestions from "./Suggestions";
import TeamSelector from "./TeamSelector";
import TrashCan from "./TrashCan";

interface DraftSimulatorProps {
  map: GameMap;
  onChangeMap: () => void;
}

const DraftSimulator = ({ map, onChangeMap }: DraftSimulatorProps) => {
  const { t } = useTranslation();
  const draftRef = useRef<HTMLDivElement>(null);

  const [firstPick, setFirstPick] = useState<Team>("blue");
  const [picks, setPicks] = useState(EMPTY_PICKS);
  const [bans, setBans] = useState<Brawler[]>([]);
  const [showCompletion, setShowCompletion] = useState(false);
  const ai = useSuggestions();

  const phase = getPhase(picks);
  const pickCount = picks.filter(Boolean).length;

  const getTeam = (brawler: Brawler) =>
    TEAMS.find((team) =>
      getTeamTurns(team, firstPick).some((turn) => picks[turn] === brawler),
    );

  const updatePicks = (next: Picks) => {
    setPicks(next);
    // La recomendación deja de valer si cambia algún pick anterior a su fase.
    if (ai.state.status !== "idle") {
      const [start] = PHASE_TURNS[ai.state.phase - 1];
      if (next.slice(0, start).some((pick, turn) => pick !== picks[turn])) {
        ai.reset();
      }
    }
  };

  const removePick = (turn: number) => {
    toast.info(t("brawler_removed", { name: picks[turn]?.name }));
    updatePicks(placePicks(picks, [turn], [null]));
  };

  const movePick = (from: number, to: number) => {
    updatePicks(placePicks(picks, [from, to], [picks[to], picks[from]]));
  };

  const removeBan = (brawler: Brawler) => {
    setBans(bans.filter((banned) => banned !== brawler));
    toast.info(t("brawler_unbanned", { name: brawler.name }));
  };

  const togglePick = (brawler: Brawler) => {
    if (bans.includes(brawler)) return removeBan(brawler);
    if (picks.includes(brawler)) return removePick(picks.indexOf(brawler));

    const turn = picks.indexOf(null);
    if (turn === -1 || turn === LAST_TURN) {
      toast.error(t("max_picks_error"));
      return;
    }
    updatePicks(placePicks(picks, [turn], [brawler]));
  };

  const toggleBan = (brawler: Brawler) => {
    if (bans.includes(brawler)) return removeBan(brawler);
    if (bans.length === MAX_BANS) {
      toast.error(t("max_bans_error"));
      return;
    }
    setBans([...bans, brawler]);
    if (picks.includes(brawler)) {
      updatePicks(placePicks(picks, [picks.indexOf(brawler)], [null]));
    }
    toast.info(t("brawler_banned", { name: brawler.name }));
  };

  const resetDraft = () => {
    setPicks(EMPTY_PICKS);
    setBans([]);
    ai.reset();
    toast.info(t("draft_reset"));
  };

  const applySuggestion = ({ brawlers }: Suggestion): boolean => {
    if (ai.state.status !== "ready") return false;
    const turns = PHASE_TURNS[ai.state.phase - 1];
    // El draft puede haber cambiado desde que se pidió la recomendación.
    const otherPicks = placePicks(picks, turns, []);
    if (brawlers.some((b) => bans.includes(b) || otherPicks.includes(b))) {
      toast.error(t("recommendation_unavailable"));
      return false;
    }
    updatePicks(placePicks(picks, turns, brawlers));
    if (turns.includes(LAST_TURN)) setShowCompletion(true);
    draftRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  /** Por qué no se puede pedir una recomendación. */
  const getHint = () => {
    const skipped = getSkippedTurns(picks);
    if (skipped.length > 0) {
      const missing = skipped.map((turn) => turn + 1).join(", ");
      return t("missing_picks", { picks: missing });
    }
    return pickCount === picks.length
      ? t("draft_completed")
      : t("select_pick", { number: pickCount + 1 });
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="mx-auto w-full max-w-6xl animate-fade-in px-4">
        <section className="glass-panel mb-6 overflow-hidden">
          <PanelHeader icon={Flag} title={t("battle_setup")}>
            <ol className="hidden gap-2 md:flex">
              {PHASE_TURNS.map((turns, i) => (
                <li
                  key={i}
                  className={cn(
                    "rounded-full border-[3px] border-foreground bg-white/85 px-2.5 py-1 font-brawl text-xs uppercase text-slate-600 shadow-sticker-sm",
                    turns.every((turn) => picks[turn]) &&
                      "bg-emerald-400 text-emerald-950",
                    phase === i + 1 && "bg-brawl-gold text-amber-950",
                  )}
                >
                  {t("phase_label", { number: i + 1 })}
                </li>
              ))}
            </ol>
          </PanelHeader>
          <div className="grid gap-4 p-4 md:grid-cols-3 md:gap-6">
            <SetupSection icon={MapIcon} label={t("map")}>
              <SelectedMap map={map} onChange={onChangeMap} />
            </SetupSection>
            <SetupSection icon={Shield} label={t("first_pick")}>
              <TeamSelector selected={firstPick} onSelect={setFirstPick} />
            </SetupSection>
            <SetupSection icon={Ban} label={t("bans")}>
              <Bans bans={bans} onToggle={toggleBan} />
            </SetupSection>
          </div>
        </section>

        <section className="glass-panel mb-6 overflow-hidden" ref={draftRef}>
          <PanelHeader icon={Swords} title={t("current_draft")}>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border-[3px] border-foreground bg-brawl-gold px-3 py-1 font-brawl text-xs uppercase tracking-wider text-amber-950 shadow-sticker-sm sm:inline">
                {pickCount}/{picks.length} picks
              </span>
              <TrashCan onReset={resetDraft} onRemove={removePick} />
            </div>
          </PanelHeader>
          <div className="grid gap-4 p-4 md:grid-cols-2">
            {TEAMS.map((team) => (
              <DraftTeam
                key={team}
                team={team}
                turns={getTeamTurns(team, firstPick)}
                picks={picks}
                onRemove={removePick}
                onMove={movePick}
              />
            ))}
          </div>
          <div className="border-t-[3px] border-foreground bg-accent/10 p-4">
            <Button
              onClick={() => ai.request(phase, map, picks, bans)}
              disabled={phase === 0 || ai.state.status === "loading"}
              variant="ai"
              size="lg"
              className="h-auto min-h-12 w-full whitespace-normal"
            >
              <Swords />
              {t(phase ? `generate_phase_${phase}` : "generate_best_option")}
            </Button>
            {phase === 0 && (
              <p className="mt-3 flex items-center justify-center gap-1.5 font-brawl text-xs uppercase tracking-wider">
                <Info size={14} />
                {getHint()}
              </p>
            )}
          </div>
        </section>

        <Suggestions state={ai.state} onApply={applySuggestion} />

        <BrawlerGrid
          bans={bans}
          getTeam={getTeam}
          onPick={togglePick}
          onBan={toggleBan}
        />

        <DraftCompletionDialog
          isOpen={showCompletion}
          onClose={() => setShowCompletion(false)}
          picks={picks}
          firstPick={firstPick}
        />
      </div>
    </DndProvider>
  );
};

interface SetupSectionProps {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}

const SetupSection = ({ icon: Icon, label, children }: SetupSectionProps) => (
  <div>
    <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-widest text-foreground/80">
      <span className="rounded-md border-2 border-foreground bg-brawl-gold p-1 shadow-sticker-sm">
        <Icon size={12} className="text-amber-950" />
      </span>
      {label}
      <span className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-foreground/40 to-transparent" />
    </h3>
    {children}
  </div>
);

export default DraftSimulator;
