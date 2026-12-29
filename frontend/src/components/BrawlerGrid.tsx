import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowDownAZ, ArrowUpAZ, Filter, LayoutGrid } from "lucide-react";
import { Brawler, RARITIES, type Rarity, searchBrawlers } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import BrawlerCard from "./BrawlerCard";
import SearchInput from "./SearchInput";

const RARITY_BACKGROUND: Record<Rarity, string> = {
  Common: "bg-blue-200 dark:bg-blue-800/40",
  Rare: "bg-green-300 dark:bg-green-700/40",
  "Super Rare": "bg-blue-400 dark:bg-blue-600/50",
  Epic: "bg-purple-300 dark:bg-purple-700/40",
  Mythic: "bg-red-300 dark:bg-red-700/40",
  Legendary: "bg-yellow-300 dark:bg-yellow-700/40",
};

const SORT_OPTIONS = [
  { order: "rarity", icon: LayoutGrid },
  { order: "name_az", icon: ArrowDownAZ },
  { order: "name_za", icon: ArrowUpAZ },
] as const;
type SortOrder = (typeof SORT_OPTIONS)[number]["order"];

interface BrawlerGridProps {
  bans: Brawler[];
  getTeam: (brawler: Brawler) => Team | undefined;
  onPick: (brawler: Brawler) => void;
  onBan: (brawler: Brawler) => void;
}

const BrawlerGrid = ({ bans, getTeam, onPick, onBan }: BrawlerGridProps) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [order, setOrder] = useState<SortOrder>("rarity");
  const [showSort, setShowSort] = useState(false);

  const found = searchBrawlers(searchTerm);
  const direction = order === "name_az" ? 1 : -1;
  const groups =
    order === "rarity"
      ? RARITIES.map((rarity) => ({
          rarity,
          members: found.filter((brawler) => brawler.rarity === rarity),
        })).filter(({ members }) => members.length > 0)
      : [
          {
            rarity: null,
            members: found.sort(
              (a, b) => direction * a.name.localeCompare(b.name),
            ),
          },
        ];

  return (
    <div className="glass-panel brawler-grid animate-fade-in p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-lg font-bold">
          {t("select_brawlers")}
        </h3>

        <div className="relative">
          <button
            onClick={() => setShowSort(!showSort)}
            className="flex items-center space-x-1 rounded-lg border-2 border-foreground bg-card px-3 py-2 text-foreground shadow-sticker-sm transition-all hover:-translate-y-0.5"
          >
            <Filter size={16} />
            <span className="text-sm">{t("sort_by")}</span>
          </button>

          {showSort && (
            <div className="absolute right-0 z-10 mt-1 w-48 overflow-hidden rounded-lg border-2 border-foreground bg-popover text-popover-foreground shadow-sticker">
              {SORT_OPTIONS.map(({ order: option, icon: Icon }) => (
                <button
                  key={option}
                  onClick={() => {
                    setOrder(option);
                    setShowSort(false);
                  }}
                  className="flex w-full items-center space-x-2 p-2 text-sm transition-colors hover:bg-muted"
                >
                  <Icon size={16} />
                  <span>{t(`sort_${option}`)}</span>
                  {order === option && (
                    <span className="!ml-auto text-primary">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-6">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={t("search_brawlers")}
        />
      </div>

      <div className="space-y-6">
        {groups.map(({ rarity, members }) => (
          <div key={rarity}>
            {rarity && (
              <h4
                className={`mb-3 rounded-lg p-2 font-display text-sm font-semibold ${RARITY_BACKGROUND[rarity]}`}
              >
                {t(`rarity_${rarity}`)}
              </h4>
            )}
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12">
              {members.map((brawler) => (
                <BrawlerCard
                  key={brawler.name}
                  brawler={brawler}
                  banned={bans.includes(brawler)}
                  team={getTeam(brawler)}
                  onClick={() => onPick(brawler)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    onBan(brawler);
                  }}
                />
              ))}
            </div>
          </div>
        ))}

        {found.length === 0 && (
          <p className="py-8 text-center font-display text-muted-foreground">
            {t("no_brawlers_found")}
          </p>
        )}
      </div>
    </div>
  );
};

export default BrawlerGrid;
