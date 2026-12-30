import type { Brawler } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import { teamStyles } from "./teamStyles";

interface PickTileProps {
  brawler: Brawler;
  team: Team;
  className?: string;
}

/** Retrato inclinado de un brawler elegido, con el color de su equipo. */
const PickTile = ({ brawler, team, className }: PickTileProps) => (
  <div
    className={cn(
      "tile aspect-[6/5] shadow-lg ring-2",
      teamStyles[team].slot,
      className,
    )}
  >
    <img
      src={brawler.image}
      alt={brawler.name}
      draggable={false}
      onError={showPlaceholder}
    />
    <p
      aria-hidden
      className="absolute -inset-x-2 bottom-0 truncate bg-gradient-to-t from-arena to-transparent px-4 pb-1 pt-5 text-center font-display text-sm text-white sm:text-base"
    >
      {brawler.name}
    </p>
  </div>
);

export default PickTile;
