import { type Ref, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Ban, MousePointerClick } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Segmented } from "@/components/ui/segmented";
import { Brawler, RARITIES, type Rarity, searchBrawlers } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import BrawlerCard from "./BrawlerCard";
import SearchInput from "./SearchInput";
import { rarityColor } from "./styles";

const SORT_ORDERS = ["rarity", "name_az", "name_za"] as const;
type SortOrder = (typeof SORT_ORDERS)[number];

// Común y Ultralegendario tienen muy pocos: comparten fila con la rareza de al
// lado, para no gastar una.
const [common, rare, superRare, epic, mythic, legendary, ultra] = RARITIES;
const ROWS: Rarity[][] = [
  [common, rare],
  [superRare],
  [epic],
  [mythic],
  [legendary, ultra],
];

/** Cómo entran, salen y se recolocan al filtrar u ordenar. */
const APPEAR = {
  layout: "position" as const,
  initial: { opacity: 0, scale: 0.5 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.5, transition: { duration: 0.15 } },
  // Curvas fijas y cortas: con decenas a la vez, cuestan menos que un muelle.
  transition: { duration: 0.25, ease: "easeOut" as const },
};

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
  const listRef = useRef<HTMLDivElement>(null);
  /** Lo que queda tras filtrar u ordenar se mira desde el principio. */
  const showFromTop = <T,>(set: (value: T) => void, value: T) => {
    listRef.current!.scrollTop = 0;
    set(value);
  };

  const found = searchBrawlers(searchTerm);
  const direction = order === "name_az" ? 1 : -1;
  const rows =
    order === "rarity"
      ? ROWS.map((row) =>
          found.filter((brawler) => row.includes(brawler.rarity)),
        )
      : [found.sort((a, b) => direction * a.name.localeCompare(b.name))];
  // Solo se miden las posiciones cuando cambia lo que se ve, no en cada pick.
  const view = `${order}:${searchTerm.trim().toLowerCase()}`;

  // Todo en una sola cuadrícula, títulos incluidos: así al filtrar cada cosa se
  // desliza hasta su sitio, cambie o no de fila.
  const items = rows.flatMap((members, row) => {
    if (members.length === 0) return [];
    const cards = members.map((brawler, i) => (
      <motion.div
        key={brawler.name}
        {...APPEAR}
        layoutDependency={view}
        className="relative grid min-w-0 hover:z-10"
      >
        <BrawlerCard
          brawler={brawler}
          banned={bans.includes(brawler)}
          team={getTeam(brawler)}
          banMode={mode === "ban"}
          // Desordenado, para que no parezca un barrido.
          scanDelay={isScanning ? -((i * 677) % 1600) : null}
          onClick={() => (mode === "ban" ? onBan : onPick)(brawler)}
          onBan={() => onBan(brawler)}
        />
      </motion.div>
    ));
    if (order !== "rarity") return cards;

    const rarities = [...new Set(members.map((brawler) => brawler.rarity))];
    const title = (
      <motion.h3
        key={`title-${ROWS[row][0]}`}
        {...APPEAR}
        layoutDependency={view}
        className="col-span-full mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 pb-0.5 text-lg first:mt-0"
      >
        {rarities.map((rarity) => (
          <span key={rarity} className="flex items-center gap-2">
            <span
              aria-hidden
              className={`h-5 w-3 -skew-x-6 rounded-sm border-2 ${rarityColor[rarity]}`}
            />
            {t(`rarity_${rarity}`)}
          </span>
        ))}
      </motion.h3>
    );
    return [title, ...cards];
  });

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
          onChange={(value) => showFromTop(setSearchTerm, value)}
          placeholder={t("search_brawlers")}
          className="order-last w-full sm:order-none sm:w-auto sm:flex-1"
        />
        <Segmented
          label={t("sort_by")}
          value={order}
          onChange={(value) => showFromTop(setOrder, value)}
          options={SORT_ORDERS.map((value) => ({
            value,
            label: t(`sort_${value}`),
          }))}
        />
      </div>

      <motion.div
        ref={listRef}
        layoutScroll
        className="min-h-0 p-4 lg:overflow-y-auto lg:pt-3"
      >
        <div className="relative grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2.5">
          <AnimatePresence initial={false} mode="popLayout">
            {items}
          </AnimatePresence>
        </div>

        {found.length === 0 && (
          <p className="py-8 text-center text-muted-foreground">
            {t("no_brawlers_found")}
          </p>
        )}
      </motion.div>
    </section>
  );
};

export default BrawlerGrid;
