import { type Ref, useState } from "react";
import { useTranslation } from "react-i18next";
import { Ban, MousePointerClick } from "lucide-react";
import { Segmented } from "@/components/ui/segmented";
import { Brawler, RARITIES, type Rarity, searchBrawlers } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import BrawlerCard from "./BrawlerCard";
import SearchInput from "./SearchInput";
import { rarityColor } from "./styles";

const SORT_ORDERS = ["rarity", "name_az", "name_za"] as const;
type SortOrder = (typeof SORT_ORDERS)[number];

// Común solo tiene a Shelly: va en la misma fila que Raro, para no gastar una.
const [common, rare, ...others] = RARITIES;
const ROWS: Rarity[][] = [[common, rare], ...others.map((rarity) => [rarity])];

/** Lo que hace el clic en un brawler. */
export type ClickMode = "pick" | "ban";

interface BrawlerGridProps {
  ref: Ref<HTMLElement>;
  mode: ClickMode;
  onModeChange: (mode: ClickMode) => void;
  bans: Brawler[];
  /** La IA está pensando: se ve cómo repasa los brawlers. */
  isScanning: boolean;
  getTeam: (brawler: Brawler) => Team | undefined;
  onPick: (brawler: Brawler) => void;
  onBan: (brawler: Brawler) => void;
}

const BrawlerGrid = ({
  ref,
  mode,
  onModeChange,
  bans,
  isScanning,
  getTeam,
  onPick,
  onBan,
}: BrawlerGridProps) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [order, setOrder] = useState<SortOrder>("rarity");

  const found = searchBrawlers(searchTerm);
  const direction = order === "name_az" ? 1 : -1;
  const groups = (
    order === "rarity"
      ? ROWS.map((row) =>
          found.filter((brawler) => row.includes(brawler.rarity)),
        )
      : [found.sort((a, b) => direction * a.name.localeCompare(b.name))]
  )
    .filter((members) => members.length > 0)
    .map((members) => ({
      members,
      /** Las rarezas que encabezan la fila: ninguna al ordenar por nombre. */
      rarities:
        order === "rarity"
          ? [...new Set(members.map((brawler) => brawler.rarity))]
          : [],
    }));

  return (
    <section
      ref={ref}
      aria-label={t("brawlers")}
      className="brawler-grid panel flex min-h-0 scroll-mt-20 flex-col"
    >
      <div className="bar flex flex-wrap items-center gap-3 p-3 lg:py-2">
        <Segmented
          label={t("click_mode")}
          value={mode}
          onChange={onModeChange}
          options={[
            {
              value: "pick",
              label: (
                <>
                  <MousePointerClick /> {t("mode_pick")}
                </>
              ),
            },
            {
              value: "ban",
              label: (
                <>
                  <Ban /> {t("mode_ban")}
                </>
              ),
              active: { pill: "bg-team-red", text: "text-white" },
            },
          ]}
        />
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={t("search_brawlers")}
          className="order-last w-full sm:order-none sm:w-auto sm:flex-1"
        />
        <Segmented
          label={t("sort_by")}
          value={order}
          onChange={setOrder}
          options={SORT_ORDERS.map((value) => ({
            value,
            label: t(`sort_${value}`),
          }))}
        />
      </div>

      <div className="min-h-0 space-y-6 p-4 lg:overflow-y-auto lg:pt-3">
        {groups.map(({ rarities, members }) => (
          <div key={rarities.join()}>
            {rarities.length > 0 && (
              <h3 className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-lg">
                {rarities.map((rarity) => (
                  <span key={rarity} className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className={`h-5 w-3 -skew-x-6 rounded-sm border-2 ${rarityColor[rarity]}`}
                    />
                    {t(`rarity_${rarity}`)}
                  </span>
                ))}
              </h3>
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2.5">
              {members.map((brawler, i) => (
                <BrawlerCard
                  key={brawler.name}
                  brawler={brawler}
                  banned={bans.includes(brawler)}
                  team={getTeam(brawler)}
                  banMode={mode === "ban"}
                  // Desordenado, para que no parezca un barrido.
                  scanDelay={isScanning ? -((i * 677) % 1600) : null}
                  onClick={() => (mode === "ban" ? onBan : onPick)(brawler)}
                  onBan={() => onBan(brawler)}
                />
              ))}
            </div>
          </div>
        ))}

        {found.length === 0 && (
          <p className="py-8 text-center text-muted-foreground">
            {t("no_brawlers_found")}
          </p>
        )}
      </div>
    </section>
  );
};

export default BrawlerGrid;
