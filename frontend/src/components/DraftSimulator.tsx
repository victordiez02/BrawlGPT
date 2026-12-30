import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Segmented } from "@/components/ui/segmented";
import { useReaction } from "@/hooks/useReaction";
import { useSuggestions } from "@/hooks/useSuggestions";
import type { Suggestion } from "@/lib/api";
import type { Brawler } from "@/lib/brawlers";
import {
  EMPTY_PICKS,
  getMissingTurns,
  getTeamTurns,
  getTurnStatus,
  getTurnTeam,
  ignoresSuggestions,
  LAST_TURN,
  MAX_BANS,
  PHASE_TURNS,
  type Picks,
  placePicks,
  type Team,
  TEAMS,
} from "@/lib/draft";
import { dividerTraces } from "@/lib/circuits";
import { preloadImages, showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import { type GameMap, localName } from "@/lib/maps";
import Bans from "./Bans";
import BrawlerGrid, { type ClickMode } from "./BrawlerGrid";
import CircuitField from "./CircuitField";
import DraftCompletionDialog from "./DraftCompletionDialog";
import DraftTeam from "./DraftTeam";
import PickTile from "./PickTile";
import ResetButton, { TRASH_ID } from "./ResetButton";
import Suggestions from "./Suggestions";
import { teamStyles } from "./styles";

/** Lo que tarda en verse entrar un pick: los de la IA, escaneados, más. */
const REVEAL_MS = 1500;
const LAND_MS = 600;

interface DraftSimulatorProps {
  map: GameMap;
  onChangeMap: () => void;
}

const DraftSimulator = ({ map, onChangeMap }: DraftSimulatorProps) => {
  const { t, i18n } = useTranslation();
  const boardRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLElement>(null);

  const [firstPick, setFirstPick] = useState<Team>("blue");
  const [picks, setPicks] = useState(EMPTY_PICKS);
  const [bans, setBans] = useState<Brawler[]>([]);
  const [clickMode, setClickMode] = useState<ClickMode>("pick");
  const [showCompletion, setShowCompletion] = useState(false);
  /** El draft que se acaba de completar: al momento se felicita. */
  const [completed, setCompleted] = useState<Picks | null>(null);
  /** Turnos que acaba de rellenar la IA: entran con su propia animación. */
  const [aiTurns, setAiTurns] = useState<number[]>([]);
  /** La opción de la IA que se está mirando. */
  const [preview, setPreview] = useState<Brawler[] | null>(null);
  /** Turno del pick que se está arrastrando. */
  const [dragged, setDragged] = useState<number | null>(null);
  const [isOverTrash, setIsOverTrash] = useState(false);
  const sensors = useSensors(
    // Con unos píxeles de margen, un clic sigue siendo un clic.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // En táctil hay que dejar el dedo un momento: así se sigue pudiendo
    // desplazar la página.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
  );
  const ai = useSuggestions();
  const reaction = useReaction();

  // Los retratos grandes del final, según se eligen.
  useEffect(
    () => preloadImages(picks.flatMap((pick) => pick?.model ?? [])),
    [picks],
  );

  // Primero se ve entrar el pick que cierra el draft. Si el draft cambia antes,
  // ya no se abre nada.
  useEffect(() => {
    if (completed !== picks) return;
    const delay = aiTurns.length > 0 ? REVEAL_MS : LAND_MS;
    const timer = setTimeout(() => setShowCompletion(true), delay);
    return () => clearTimeout(timer);
  }, [completed, picks, aiTurns]);

  const status = getTurnStatus(picks);
  const pickCount = picks.filter(Boolean).length;

  const getTeam = (brawler: Brawler) =>
    TEAMS.find((team) =>
      getTeamTurns(team, firstPick).some((turn) => picks[turn] === brawler),
    );

  const updatePicks = (next: Picks) => {
    setPicks(next);
    if (next.every(Boolean) && !picks.every(Boolean)) setCompleted(next);
    setAiTurns([]);
    // La recomendación deja de valer si cambia algún pick anterior a su fase.
    if (ai.state.status !== "idle") {
      const [start] = PHASE_TURNS[ai.state.phase - 1];
      if (next.slice(0, start).some((pick, turn) => pick !== picks[turn])) {
        ai.reset();
      }
    }
  };

  const removePick = (turn: number) => {
    updatePicks(placePicks(picks, [turn], [null]));
  };

  const movePick = (from: number, to: number) => {
    updatePicks(placePicks(picks, [from, to], [picks[to], picks[from]]));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDragged(null);
    const from: number = active.data.current!.turn;
    if (over?.id === TRASH_ID) return removePick(from);
    const to: number | undefined = over?.data.current?.turn;
    if (to !== undefined && to !== from) movePick(from, to);
  };

  const removeBan = (brawler: Brawler) => {
    setBans(bans.filter((banned) => banned !== brawler));
  };

  const togglePick = (brawler: Brawler) => {
    if (bans.includes(brawler)) return removeBan(brawler);
    if (picks.includes(brawler)) return removePick(picks.indexOf(brawler));

    const turn = picks.indexOf(null);
    if (turn === -1) {
      toast.error(t("draft_full_error"));
      return;
    }
    const next = placePicks(picks, [turn], [brawler]);
    updatePicks(next);

    // Elegir otra cosa justo donde había recomendado le sienta mal.
    const { state } = ai;
    if (
      state.status === "ready" &&
      PHASE_TURNS[state.phase - 1].includes(turn) &&
      ignoresSuggestions(
        next,
        state.phase,
        state.suggestions.map((suggestion) => suggestion.brawlers),
      )
    ) {
      reaction.react("angry");
    }
  };

  const toggleBan = (brawler: Brawler) => {
    if (bans.includes(brawler)) return removeBan(brawler);
    if (bans.length === MAX_BANS) {
      toast.error(t("max_bans_error"));
      return;
    }
    setBans([...bans, brawler]);
    if (bans.length + 1 === MAX_BANS) setClickMode("pick");
    if (picks.includes(brawler)) {
      updatePicks(placePicks(picks, [picks.indexOf(brawler)], [null]));
    }
  };

  const resetDraft = () => {
    setPicks(EMPTY_PICKS);
    setAiTurns([]);
    setBans([]);
    ai.reset();
    toast(t("draft_reset"), {
      action: {
        label: t("undo"),
        onClick: () => {
          setPicks(picks);
          setBans(bans);
        },
      },
    });
  };

  const applySuggestion = ({ brawlers }: Suggestion) => {
    if (ai.state.status !== "ready") return false;
    const turns = PHASE_TURNS[ai.state.phase - 1];
    // El draft puede haber cambiado desde que se pidió la recomendación.
    const otherPicks = placePicks(picks, turns, []);
    if (brawlers.some((b) => bans.includes(b) || otherPicks.includes(b))) {
      toast.error(t("recommendation_unavailable"));
      return false;
    }
    boardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const changed = turns.filter((turn, i) => picks[turn] !== brawlers[i]);
    if (changed.length === 0) {
      if (turns.includes(LAST_TURN)) setShowCompletion(true);
      return false;
    }
    updatePicks(placePicks(picks, turns, brawlers));
    setAiTurns(changed);
    return true;
  };

  const startBanning = () => {
    setClickMode("ban");
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  /** Turnos que está eligiendo la IA. */
  const thinkingTurns =
    ai.state.status === "loading" ? PHASE_TURNS[ai.state.phase - 1] : [];
  /** Turnos que se pintan de morado: los que la IA puede recomendar ahora. */
  const targetTurns =
    status.kind === "ready" ? PHASE_TURNS[status.phase - 1] : thinkingTurns;
  const getPreview = (turn: number) =>
    ai.state.status === "ready"
      ? preview?.[PHASE_TURNS[ai.state.phase - 1].indexOf(turn)]
      : undefined;

  const missingTurns = getMissingTurns(picks);
  const draggedPick = dragged === null ? null : picks[dragged];

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={({ active }) => setDragged(active.data.current!.turn)}
      onDragOver={({ over }) => setIsOverTrash(over?.id === TRASH_ID)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDragged(null)}
    >
      {/* En escritorio, la IA a la izquierda y el draft a la derecha, todo a la
          vista y centrado: en pantallas anchas se ve el fondo a los lados. En
          móvil: draft, IA y brawlers, uno debajo de otro. */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-3 lg:h-full lg:min-h-[32rem] lg:grid-cols-[minmax(21rem,31%)_minmax(0,clamp(50rem,108dvh,60rem))] lg:grid-rows-[minmax(0,1fr)] lg:justify-center lg:gap-4 xl:grid-cols-[clamp(27rem,31vw,31rem)_minmax(0,clamp(50rem,108dvh,60rem))]"
      >
        <div className="order-2 min-h-0 min-w-0 lg:order-none">
          <Suggestions
            state={ai.state}
            status={status}
            map={map}
            picks={picks}
            firstPick={firstPick}
            onRequest={() => ai.request(status.phase, map, picks, bans)}
            onRemove={removePick}
            onPreview={setPreview}
            onApply={applySuggestion}
            reaction={reaction}
          />
        </div>

        <div className="contents lg:flex lg:min-h-0 lg:flex-col lg:gap-3">
          <section
            ref={boardRef}
            aria-label={t("current_draft")}
            className="panel order-1 shrink-0"
          >
            <div className="bar flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-1.5">
              <button
                type="button"
                onClick={onChangeMap}
                className="group flex items-center gap-3 rounded-lg text-left"
              >
                <img
                  src={map.image}
                  alt=""
                  onError={showPlaceholder}
                  className="h-11 w-9 rounded-md bg-steel object-cover"
                />
                <span>
                  <span className="game-text block text-xl">
                    {localName(map, i18n.language)}
                  </span>
                  <span className="text-sm text-primary underline-offset-4 group-hover:underline">
                    {t("change_map")}
                  </span>
                </span>
              </button>

              <div className="flex items-center gap-2.5">
                <p className="text-sm text-white/75">{t("first_pick")}</p>
                <Segmented
                  label={t("first_pick")}
                  value={firstPick}
                  onChange={setFirstPick}
                  options={TEAMS.map((team) => ({
                    value: team,
                    label: t(`side_${team}`),
                    active: {
                      pill: teamStyles[team].background,
                      text: "text-white",
                    },
                  }))}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-sm text-white/75">
                  {t("bans")}{" "}
                  <span className="tabular-nums">
                    {bans.length}/{MAX_BANS}
                  </span>
                </p>
                <Bans bans={bans} onAdd={startBanning} onRemove={removeBan} />
              </div>

              <div className="ml-auto flex items-center gap-3">
                <p className="text-sm text-white/75 lg:hidden 2xl:block">
                  {pickCount}/{picks.length} picks
                </p>
                <ResetButton onReset={resetDraft} />
              </div>
            </div>

            <div className="arena px-4 pb-2 pt-2 sm:px-5">
              <img
                src={map.mode.banner}
                alt=""
                className="absolute inset-0 -z-20 size-full scale-110 object-cover"
              />
              {/* La corriente por la raya del medio: tumbada en móvil y, en
                  pantallas anchas, girada 6° como ella. */}
              <CircuitField
                draw={dividerTraces}
                isLong
                isBusy={thinkingTurns.length > 0}
                isAlert={reaction.mood === "angry"}
                className="absolute left-0 top-1/2 h-4 w-full -translate-y-1/2 md:-top-[3%] md:left-1/2 md:h-[106%] md:w-4 md:-translate-x-1/2 md:translate-y-0 md:rotate-6"
              />
              <div className="grid gap-5 md:grid-cols-2 md:gap-16">
                {TEAMS.map((team) => (
                  <DraftTeam
                    key={team}
                    team={team}
                    turns={getTeamTurns(team, firstPick)}
                    picks={picks}
                    targetTurns={targetTurns}
                    missingTurns={missingTurns}
                    getPreview={getPreview}
                    thinkingTurns={thinkingTurns}
                    aiTurns={aiTurns}
                    onRemove={removePick}
                  />
                ))}
              </div>
              <span
                aria-hidden
                className="game-text absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-5xl md:block"
              >
                VS
              </span>
            </div>
          </section>

          <div className="order-3 min-h-0 min-w-0 lg:grid lg:flex-1">
            <BrawlerGrid
              ref={gridRef}
              mode={clickMode}
              onModeChange={setClickMode}
              bans={bans}
              isScanning={thinkingTurns.length > 0}
              getTeam={getTeam}
              onPick={togglePick}
              onBan={toggleBan}
            />
          </div>
        </div>

        <DraftCompletionDialog
          isOpen={showCompletion}
          onClose={() => setShowCompletion(false)}
          picks={picks}
          firstPick={firstPick}
        />
      </motion.div>

      {/* Lo que sigue al puntero. Fuera del contenedor animado, para que su
          posición no dependa de él. */}
      <DragOverlay dropAnimation={null}>
        {dragged !== null && draggedPick && (
          // Sobre la papelera se encoge, para que se vea dónde va a caer.
          <div
            className={cn(
              "rotate-3 cursor-grabbing drop-shadow-[0_10px_12px_hsl(var(--ink)/0.6)] transition",
              isOverTrash && "scale-50 opacity-60",
            )}
          >
            <PickTile
              brawler={draggedPick}
              team={getTurnTeam(dragged, firstPick)}
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};

export default DraftSimulator;
