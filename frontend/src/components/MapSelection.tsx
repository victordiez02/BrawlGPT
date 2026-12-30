import { useState } from "react";
import { useTranslation } from "react-i18next";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { Lock } from "lucide-react";
import { motion } from "motion/react";
import { showPlaceholder } from "@/lib/images";
import {
  type GameMap,
  gameMaps,
  type GameMode,
  gameModes,
  localName,
} from "@/lib/maps";
import { cn } from "@/lib/utils";
import SearchInput from "./SearchInput";

const mapsOf = (mode: GameMode) => gameMaps.filter((map) => map.mode === mode);
const isPlayable = (mode: GameMode) =>
  mapsOf(mode).some((map) => map.status === "ready");

/** Primero los modos en los que ya se puede jugar. */
const MODES = [...gameModes].sort(
  (a, b) => Number(isPlayable(b)) - Number(isPlayable(a)),
);

interface MapSelectionProps {
  /** Modo que se enseña al entrar: el del último mapa jugado. */
  initialMode?: GameMode;
  onSelect: (map: GameMap) => void;
}

/** Primero se elige el modo y después el mapa, sobre el escenario del modo. */
const MapSelection = ({
  initialMode = MODES[0],
  onSelect,
}: MapSelectionProps) => {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState(initialMode);
  const [searchTerm, setSearchTerm] = useState("");

  // Al buscar se miran los mapas de todos los modos, primero los jugables.
  const search = searchTerm.trim().toLowerCase();
  const maps = search
    ? gameMaps
        .filter((map) =>
          [map.name, map.es, map.mode.name, map.mode.es].some((text) =>
            text.toLowerCase().includes(search),
          ),
        )
        .sort(
          (a, b) =>
            Number(a.status === "locked") - Number(b.status === "locked"),
        )
    : mapsOf(mode);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-full flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">{t("select_map")}</h1>
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={t("search_maps")}
          className="w-full sm:w-64"
        />
      </div>

      <ToggleGroup.Root
        type="single"
        aria-label={t("game_mode")}
        value={search ? "" : mode.name}
        onValueChange={(name) => {
          // Radix manda "" al pulsar el modo que ya está elegido.
          const next = MODES.find((option) => option.name === name);
          if (next) setMode(next);
          setSearchTerm("");
        }}
        className="grid shrink-0 grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3"
      >
        {MODES.map((option) => (
          <ModeTab key={option.name} mode={option} />
        ))}
      </ToggleGroup.Root>

      <section
        aria-label={search ? t("search_maps") : localName(mode, i18n.language)}
        className="relative isolate flex min-h-[22rem] flex-1 flex-col overflow-hidden rounded-2xl border-[3px] bg-muted shadow-[0_5px_0_hsl(var(--ink)/0.55)]"
      >
        {/* El escenario: el arte del modo, teñido de su color. */}
        {!search && (
          <>
            <motion.img
              key={mode.name}
              src={mode.banner}
              alt=""
              initial={{ opacity: 0, scale: 1.12 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 -z-20 size-full object-cover"
            />
            <span
              className="absolute inset-0 -z-10 opacity-60"
              style={{
                background: `linear-gradient(180deg, ${mode.color}, hsl(var(--ink)))`,
              }}
            />
          </>
        )}

        {!search && !isPlayable(mode) && (
          <div className="bar flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b-[3px] px-4 py-2 text-center">
            <h2 className="flex items-center gap-2 text-lg">
              <Lock className="size-4" />
              {t("maps_locked")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("maps_locked_desc")}
            </p>
          </div>
        )}

        {maps.length === 0 ? (
          <p className="m-auto p-8 text-center text-muted-foreground">
            {t("no_maps_found")}
          </p>
        ) : (
          <ul
            className={cn(
              "grid grid-cols-2 gap-3 p-3 sm:gap-5 sm:p-5",
              search
                ? "overflow-y-auto sm:grid-cols-3 lg:grid-cols-4"
                : "flex-1 auto-rows-[minmax(16rem,1fr)] sm:grid-cols-[repeat(var(--maps),minmax(0,22rem))] sm:justify-center",
            )}
            style={{ "--maps": maps.length } as React.CSSProperties}
          >
            {maps.map((map, i) => (
              <motion.li
                key={map.name}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  bounce: 0.35,
                  duration: 0.6,
                  delay: i * 0.07,
                }}
                className={cn("min-h-0", search && "h-72")}
              >
                <MapCard
                  map={map}
                  showMode={search !== ""}
                  onSelect={onSelect}
                />
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </motion.div>
  );
};

/** Pestaña de un modo, con su arte de fondo. */
const ModeTab = ({ mode }: { mode: GameMode }) => {
  const { t, i18n } = useTranslation();
  const playable = isPlayable(mode);

  return (
    <ToggleGroup.Item
      value={mode.name}
      className="group relative isolate flex h-20 min-w-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-[3px] px-1 text-center shadow-[0_4px_0_hsl(var(--ink)/0.55)] transition hover:brightness-110 data-[state=on]:-translate-y-1 data-[state=on]:border-primary data-[state=on]:shadow-[0_6px_0_hsl(var(--ink)/0.55),0_0_20px_hsl(var(--primary)/0.6)] lg:flex-row lg:justify-start lg:gap-2 lg:px-2.5 lg:text-left"
      style={{ backgroundColor: mode.color }}
    >
      <img
        src={mode.banner}
        alt=""
        className={cn(
          "absolute inset-0 -z-10 size-full object-cover opacity-40 transition duration-300 group-hover:scale-110 group-data-[state=on]:opacity-60",
          !playable && "grayscale",
        )}
      />
      <img
        src={mode.icon}
        alt=""
        onError={showPlaceholder}
        className={cn(
          "size-7 shrink-0 lg:size-10",
          !playable && "opacity-60 grayscale",
        )}
      />
      <span className="min-w-0">
        <span className="game-text block text-xs leading-none tracking-normal sm:text-sm lg:text-base">
          {localName(mode, i18n.language)}
        </span>
        <span className="mt-1 hidden items-center gap-1 text-xs text-white [text-shadow:0_1px_2px_hsl(var(--ink))] sm:flex sm:justify-center lg:justify-start">
          {!playable && <Lock className="size-3" />}
          {playable
            ? t("map_count", { total: mapsOf(mode).length })
            : t("coming_soon")}
        </span>
      </span>
    </ToggleGroup.Item>
  );
};

interface MapCardProps {
  map: GameMap;
  /** Con mapas de varios modos a la vista, cada uno dice el suyo. */
  showMode: boolean;
  onSelect: (map: GameMap) => void;
}

/** Un mapa a lo grande. Los que aún no tienen datos no se pueden elegir. */
const MapCard = ({ map, showMode, onSelect }: MapCardProps) => {
  const { t, i18n } = useTranslation();
  const isLocked = map.status === "locked";

  return (
    <button
      type="button"
      onClick={() => onSelect(map)}
      disabled={isLocked}
      className="group relative flex size-full flex-col overflow-hidden rounded-xl border-[3px] bg-ink/70 shadow-[0_5px_0_hsl(var(--ink)/0.55)] transition duration-200 enabled:hover:-translate-y-1.5 enabled:hover:border-primary enabled:hover:shadow-[0_8px_0_hsl(var(--ink)/0.55),0_0_28px_hsl(var(--primary)/0.55)]"
    >
      <span className="relative block min-h-0 w-full flex-1">
        <img
          src={map.image}
          alt=""
          onError={showPlaceholder}
          className={cn(
            "absolute inset-0 size-full object-contain p-2.5 transition duration-300 group-enabled:group-hover:scale-105",
            isLocked && "opacity-50 grayscale",
          )}
        />
        {isLocked ? (
          <Lock className="absolute inset-0 m-auto size-10 text-white drop-shadow-[0_3px_0_hsl(var(--ink))]" />
        ) : (
          <span
            aria-hidden
            className="game-text absolute inset-x-0 bottom-3 mx-auto w-fit rounded-lg border-[3px] bg-gradient-to-b from-[#ffe14a] to-[#ffb800] px-4 py-2 text-base opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {t("play_here")}
          </span>
        )}
      </span>
      <span
        className="flex w-full items-center justify-center gap-2 border-t-[3px] px-2 py-2.5 text-center"
        style={{ backgroundColor: isLocked ? undefined : map.mode.color }}
      >
        {showMode && (
          <img
            src={map.mode.icon}
            alt=""
            onError={showPlaceholder}
            className="size-7 shrink-0"
          />
        )}
        <span className="min-w-0">
          <span className="game-text block text-base leading-tight sm:text-xl">
            {localName(map, i18n.language)}
          </span>
          {showMode && (
            <span className="block text-xs text-white">
              {localName(map.mode, i18n.language)}
            </span>
          )}
        </span>
      </span>
    </button>
  );
};

export default MapSelection;
