import { Ban } from "lucide-react";
import type { Brawler } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import { rarityColor, teamStyles } from "./styles";

interface BrawlerCardProps {
  brawler: Brawler;
  /** Equipo que lo ha elegido. */
  team?: Team;
  banned: boolean;
  /** Al pulsarla se banea, en vez de elegirse. */
  banMode: boolean;
  /** Momento en que la IA lo mira mientras piensa, o `null` si no lo hace. */
  scanDelay: number | null;
  onClick: () => void;
  onBan: () => void;
}

const BrawlerCard = ({
  brawler,
  team,
  banned,
  banMode,
  scanDelay,
  onClick,
  onBan,
}: BrawlerCardProps) => {
  const isTaken = banned || team !== undefined;

  return (
    <button
      type="button"
      onClick={onClick}
      onContextMenu={(event) => {
        event.preventDefault();
        onBan();
      }}
      aria-pressed={isTaken}
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-md border-2 ring-white transition hover:z-10 hover:scale-110 hover:ring-2 active:scale-100",
        rarityColor[brawler.rarity],
        banMode && "ring-destructive",
        team && `ring-[3px] ${teamStyles[team].ring}`,
      )}
    >
      <span className="relative block aspect-square w-full">
        <img
          src={brawler.image}
          alt={brawler.name}
          loading="lazy"
          onError={showPlaceholder}
          className={cn(
            "size-full object-cover",
            isTaken && "brightness-[0.35]",
            banned && "grayscale",
          )}
        />
        {banned && (
          <Ban
            className="absolute inset-0 m-auto size-3/5 text-destructive"
            strokeWidth={3}
          />
        )}
        {scanDelay !== null && !isTaken && (
          <span
            style={{ animationDelay: `${scanDelay}ms` }}
            className="absolute inset-0 animate-consider bg-ai/60 opacity-0 shadow-[inset_0_0_0_3px_white]"
          />
        )}
      </span>
      <span
        aria-hidden
        className="game-text w-full truncate border-t-2 px-0.5 py-1 text-[0.7rem] tracking-normal"
      >
        {brawler.name}
      </span>
    </button>
  );
};

export default BrawlerCard;
