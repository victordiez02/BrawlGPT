import { Ban } from "lucide-react";
import type { Brawler } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import { teamStyles } from "./teamStyles";

interface BrawlerCardProps {
  brawler: Brawler;
  /** Equipo que lo ha elegido. */
  team?: Team;
  banned: boolean;
  /** Al pulsarla se banea, en vez de elegirse. */
  banMode: boolean;
  onClick: () => void;
  onBan: () => void;
}

const BrawlerCard = ({
  brawler,
  team,
  banned,
  banMode,
  onClick,
  onBan,
}: BrawlerCardProps) => (
  <button
    type="button"
    onClick={onClick}
    onContextMenu={(event) => {
      event.preventDefault();
      onBan();
    }}
    aria-pressed={banned || team !== undefined}
    className="group min-w-0 rounded-lg"
  >
    <span
      className={cn(
        "relative block aspect-square overflow-hidden rounded-lg bg-muted ring-2 ring-transparent transition group-hover:-translate-y-0.5 group-active:translate-y-0",
        banMode ? "group-hover:ring-destructive" : "group-hover:ring-primary",
        team && teamStyles[team].ring,
        banned && "ring-destructive",
      )}
    >
      <img
        src={brawler.image}
        alt={brawler.name}
        loading="lazy"
        onError={showPlaceholder}
        className={cn(
          "size-full object-cover transition",
          team && "opacity-40",
          banned && "opacity-40 grayscale",
        )}
      />
      {banned && (
        <Ban className="absolute inset-0 m-auto size-3/5 text-destructive" />
      )}
    </span>
    <span
      aria-hidden
      className="mt-1.5 block truncate text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground"
    >
      {brawler.name}
    </span>
  </button>
);

export default BrawlerCard;
