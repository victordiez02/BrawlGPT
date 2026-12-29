import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showPlaceholder } from "@/lib/images";
import {
  type GameMap,
  type GameMode,
  gameMaps,
  gameModes,
  localName,
} from "@/lib/maps";
import SearchInput from "./SearchInput";

interface MapSelectionProps {
  onSelect: (map: GameMap) => void;
}

const MapSelection = ({ onSelect }: MapSelectionProps) => {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<GameMode | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const search = searchTerm.trim().toLowerCase();
  const maps = gameMaps.filter(
    (map) =>
      (!mode || map.mode === mode) &&
      [map.name, map.es, map.mode.name, map.mode.es].some((text) =>
        text.toLowerCase().includes(search),
      ),
  );

  return (
    <div className="mx-auto max-w-5xl animate-fade-in">
      <div className="glass-panel mb-6 space-y-6 p-6">
        <h2 className="text-2xl">{t("select_map_first")}</h2>

        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={t("search")}
        />

        <div className="flex flex-wrap gap-2">
          <FilterButton active={!mode} onClick={() => setMode(null)}>
            {t("all_modes")}
          </FilterButton>
          {gameModes.map((option) => (
            <FilterButton
              key={option.name}
              active={mode === option}
              onClick={() => setMode(option)}
            >
              <ModeIcon mode={option} className="h-5 w-5" />
              {localName(option, i18n.language)}
            </FilterButton>
          ))}
        </div>

        {mode && (
          <div className="relative overflow-hidden rounded-lg">
            <img
              src={mode.banner}
              alt=""
              className="h-32 w-full object-cover"
              onError={showPlaceholder}
            />
            <h3 className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-center text-xl text-white">
              {localName(mode, i18n.language)}
            </h3>
          </div>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {maps.map((map) => (
          <button
            type="button"
            key={map.name}
            onClick={() => onSelect(map)}
            disabled={map.status === "locked"}
            className="glass-panel overflow-hidden text-left transition-all enabled:hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-60 disabled:grayscale"
          >
            <div className="relative h-48">
              <img
                src={map.image}
                alt=""
                className="h-full w-full object-contain"
                onError={showPlaceholder}
              />
              <ModeIcon
                mode={map.mode}
                className="absolute right-2 top-2 h-8 w-8 rounded-full border-2 border-foreground bg-black/60 p-0.5"
              />
              {map.status === "locked" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 font-brawl text-sm uppercase text-white">
                  <Lock size={32} className="mb-1" />
                  {t("locked")}
                </div>
              )}
            </div>
            <div className="border-t-2 border-foreground bg-card p-3">
              <p className="font-display text-lg">
                {localName(map, i18n.language)}
              </p>
              <p className="text-sm text-muted-foreground">
                {localName(map.mode, i18n.language)}
              </p>
            </div>
          </button>
        ))}

        {maps.length === 0 && (
          <p className="col-span-full py-12 text-center text-muted-foreground">
            {t("no_maps_found")}
          </p>
        )}
      </div>
    </div>
  );
};

const ModeIcon = ({
  mode,
  className,
}: {
  mode: GameMode;
  className: string;
}) => (
  <img src={mode.icon} alt="" className={className} onError={showPlaceholder} />
);

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

const FilterButton = ({ active, onClick, children }: FilterButtonProps) => (
  <Button
    onClick={onClick}
    size="sm"
    variant={active ? "default" : "outline"}
    className="rounded-full px-4"
  >
    {children}
  </Button>
);

export default MapSelection;
