import type { Brawler } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import { teamStyles, tileShape } from "./styles";

interface PickTileProps {
  brawler: Brawler;
  team: Team;
}

/** Retrato inclinado de un brawler elegido, con el color de su equipo. */
const PickTile = ({ brawler, team }: PickTileProps) => (
  <div className={cn("tile", tileShape, teamStyles[team].slot)}>
    <img
      src={brawler.image}
      alt={brawler.name}
      draggable={false}
      onError={showPlaceholder}
    />
    <p
      aria-hidden
      className="game-text absolute -inset-x-2 bottom-0 truncate px-3 py-1.5 text-center text-sm lg:text-xs xl:text-base"
    >
      {brawler.name}
    </p>
  </div>
);

export default PickTile;
