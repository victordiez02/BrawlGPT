import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Segmented } from "@/components/ui/segmented";
import { showPlaceholder } from "@/lib/images";
import { type GameMap, gameMaps, gameModes, localName } from "@/lib/maps";
import SearchInput from "./SearchInput";

const ALL = "all";

interface MapSelectionProps {
  onSelect: (map: GameMap) => void;
}

const MapSelection = ({ onSelect }: MapSelectionProps) => {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState(ALL);
  const [searchTerm, setSearchTerm] = useState("");

  const search = searchTerm.trim().toLowerCase();
  const maps = gameMaps.filter(
    (map) =>
      (mode === ALL || map.mode.name === mode) &&
      [map.name, map.es, map.mode.name, map.mode.es].some((text) =>
        text.toLowerCase().includes(search),
      ),
  );
  const locked = maps.filter((map) => map.status === "locked");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 py-6"
    >
      <div className="space-y-5">
        <h1 className="text-3xl sm:text-5xl">{t("select_map")}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label={t("game_mode")}
            value={mode}
            onChange={setMode}
            className="max-w-full overflow-x-auto"
            options={[
              { value: ALL, label: t("all_modes") },
              ...gameModes.map((option) => ({
                value: option.name,
                label: (
                  <>
                    <ModeIcon mode={option} />
                    {localName(option, i18n.language)}
                  </>
                ),
              })),
            ]}
          />
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={t("search_maps")}
            className="w-full sm:w-60 lg:ml-auto"
          />
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
        {maps
          .filter((map) => map.status === "ready")
          .map((map) => (
            <li key={map.name}>
              <button
                type="button"
                onClick={() => onSelect(map)}
                className="panel group block w-full text-left transition duration-200 hover:-translate-y-1.5 hover:brightness-110"
                style={{ backgroundColor: map.mode.color }}
              >
                <span className="flex min-h-[4.25rem] items-center gap-2 px-2.5 py-2">
                  <img
                    src={map.mode.icon}
                    alt=""
                    onError={showPlaceholder}
                    className="size-8"
                  />
                  <span className="min-w-0">
                    <span className="game-text mb-1 block text-base leading-none tracking-normal">
                      {localName(map, i18n.language)}
                    </span>
                    <span className="block text-sm leading-tight text-white">
                      {localName(map.mode, i18n.language)}
                    </span>
                  </span>
                </span>
                <span className="block overflow-hidden border-t-[3px] bg-ink/60">
                  <img
                    src={map.image}
                    alt=""
                    onError={showPlaceholder}
                    className="aspect-[4/5] w-full object-contain p-2 transition duration-300 group-hover:scale-110"
                  />
                </span>
              </button>
            </li>
          ))}
      </ul>

      {locked.length > 0 && (
        <section>
          <h2 className="text-xl">{t("maps_locked")}</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            {t("maps_locked_desc")}
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            {locked.map((map) => (
              <li key={map.name} className="flex items-center gap-3">
                <img
                  src={map.image}
                  alt=""
                  onError={showPlaceholder}
                  className="h-14 w-11 shrink-0 rounded-md bg-ink object-cover opacity-60 grayscale"
                />
                <span className="min-w-0 text-sm">
                  <span className="block truncate">
                    {localName(map, i18n.language)}
                  </span>
                  <span className="text-muted-foreground">
                    {localName(map.mode, i18n.language)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {maps.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          {t("no_maps_found")}
        </p>
      )}
    </motion.div>
  );
};

const ModeIcon = ({ mode }: { mode: GameMap["mode"] }) => (
  <img src={mode.icon} alt="" onError={showPlaceholder} className="size-4" />
);

export default MapSelection;
