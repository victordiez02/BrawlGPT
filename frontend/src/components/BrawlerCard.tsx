import type { MouseEvent } from "react";
import type { Brawler } from "@/lib/brawlers";
import type { Team } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import { cn } from "@/lib/utils";
import { teamStyles } from "./teamStyles";

interface BrawlerCardProps {
  brawler: Brawler;
  /** Ocupa todo el contenedor, en vez del tamaño fijo de la lista. */
  fill?: boolean;
  /** Equipo que lo ha elegido. */
  team?: Team;
  banned?: boolean;
  onClick?: () => void;
  onContextMenu?: (event: MouseEvent) => void;
}

const BrawlerCard = ({
  brawler,
  fill = false,
  team,
  banned = false,
  onClick,
  onContextMenu,
}: BrawlerCardProps) => {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={cn(
        "brawler-card block animate-scale-in",
        fill ? "h-full w-full" : "aspect-square w-full max-w-16",
        team && teamStyles[team].ring,
        banned && "brawler-card-banned",
      )}
    >
      <img
        src={brawler.image}
        alt={brawler.name}
        className={cn(
          "h-full w-full object-cover",
          // En la lista, los ya elegidos se ven apagados.
          (banned || (team && !fill)) && "opacity-70 grayscale",
        )}
        loading="lazy"
        onError={showPlaceholder}
      />

      {banned && (
        <div className="absolute inset-0">
          <div className="absolute top-1/2 h-1.5 w-full rotate-45 bg-red-500" />
          <div className="absolute top-1/2 h-1.5 w-full -rotate-45 bg-red-500" />
        </div>
      )}

      <p
        className={cn(
          "absolute inset-x-0 bottom-0 truncate text-center font-brawl text-white",
          fill
            ? "bg-black/60 p-2 uppercase tracking-wider"
            : "bg-gradient-to-t from-black/60 to-transparent p-1 text-xs",
        )}
      >
        {brawler.name}
      </p>
    </Tag>
  );
};

export default BrawlerCard;
