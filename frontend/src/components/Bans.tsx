import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Brawler, searchBrawlers } from "@/lib/brawlers";
import { MAX_BANS } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";
import BrawlerCard from "./BrawlerCard";
import SearchInput from "./SearchInput";

interface BansProps {
  bans: Brawler[];
  /** Banea el brawler, o le quita el baneo si ya lo tiene. */
  onToggle: (brawler: Brawler) => void;
}

const Bans = ({ bans, onToggle }: BansProps) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");

  const found = searchBrawlers(searchTerm).filter((b) => !bans.includes(b));

  return (
    <div className="animate-fade-in">
      <p className="mb-2 font-display text-sm">
        {t("banned_brawlers")} ({bans.length}/{MAX_BANS})
      </p>

      <div className="relative mb-4">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={t("search_to_ban")}
        />
        {searchTerm && (
          <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border-2 border-foreground bg-popover text-popover-foreground shadow-sticker">
            {found.slice(0, 8).map((brawler) => (
              <button
                key={brawler.name}
                className="flex w-full items-center space-x-3 p-2 transition-colors hover:bg-muted"
                onClick={() => {
                  onToggle(brawler);
                  setSearchTerm("");
                }}
              >
                <img
                  src={brawler.image}
                  alt=""
                  className="h-8 w-8 rounded-md"
                  onError={showPlaceholder}
                />
                <span>{brawler.name}</span>
              </button>
            ))}
            {found.length === 0 && (
              <p className="p-2 text-center text-muted-foreground">
                {t("no_brawlers_found")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {bans.map((brawler) => (
          <div key={brawler.name} className="relative w-16">
            <BrawlerCard brawler={brawler} banned />
            <button
              onClick={() => onToggle(brawler)}
              aria-label={t("remove_ban", { name: brawler.name })}
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-foreground bg-brawl-red text-white transition-transform hover:-translate-y-0.5"
            >
              ×
            </button>
          </div>
        ))}
        {bans.length === 0 && (
          <p className="col-span-full py-2 text-center font-display text-muted-foreground">
            {t("no_banned_brawlers")}
          </p>
        )}
      </div>
    </div>
  );
};

export default Bans;
