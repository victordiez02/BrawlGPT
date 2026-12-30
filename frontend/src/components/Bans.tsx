import { useTranslation } from "react-i18next";
import { Plus, X } from "lucide-react";
import type { Brawler } from "@/lib/brawlers";
import { MAX_BANS } from "@/lib/draft";
import { showPlaceholder } from "@/lib/images";

interface BansProps {
  bans: Brawler[];
  onAdd: () => void;
  onRemove: (brawler: Brawler) => void;
}

const Bans = ({ bans, onAdd, onRemove }: BansProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex gap-1.5">
      {bans.map((brawler) => (
        <button
          key={brawler.name}
          type="button"
          onClick={() => onRemove(brawler)}
          aria-label={t("remove_ban", { name: brawler.name })}
          title={t("remove_ban", { name: brawler.name })}
          className="group relative size-9 overflow-hidden rounded-md border-2 border-destructive animate-in zoom-in-75"
        >
          <img
            src={brawler.image}
            alt=""
            onError={showPlaceholder}
            className="size-full object-cover opacity-50 grayscale"
          />
          <X className="absolute inset-0 m-auto size-6 text-destructive transition group-hover:scale-125" />
        </button>
      ))}
      {Array.from({ length: MAX_BANS - bans.length }, (_, i) =>
        i === 0 ? (
          <button
            key="add"
            type="button"
            onClick={onAdd}
            aria-label={t("add_ban")}
            title={t("add_ban")}
            className="flex size-9 items-center justify-center rounded-md border border-dashed border-muted-foreground/60 text-muted-foreground transition hover:border-destructive hover:text-destructive"
          >
            <Plus className="size-4" />
          </button>
        ) : (
          <span key={i} className="size-9 rounded-md bg-muted" />
        ),
      )}
    </div>
  );
};

export default Bans;
