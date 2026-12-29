import { useTranslation } from "react-i18next";
import { ArrowLeft } from "lucide-react";
import { showPlaceholder } from "@/lib/images";
import { type GameMap, localName } from "@/lib/maps";

interface SelectedMapProps {
  map: GameMap;
  onChange: () => void;
}

const SelectedMap = ({ map, onChange }: SelectedMapProps) => {
  const { t, i18n } = useTranslation();

  return (
    <div className="animate-fade-in">
      <button
        type="button"
        onClick={onChange}
        className="glass-card flex w-full items-center gap-2 px-4 py-2 font-medium"
      >
        <ArrowLeft size={20} />
        {t("change_map")}
      </button>

      <div className="relative mt-3 overflow-hidden rounded-lg">
        <img
          src={map.image}
          alt=""
          className="h-48 w-full object-contain"
          onError={showPlaceholder}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 pt-10 text-white">
          <p className="font-bold">{localName(map, i18n.language)}</p>
          <p className="flex items-center text-sm opacity-80">
            <img
              src={map.mode.icon}
              alt=""
              className="mr-1 h-4 w-4"
              onError={showPlaceholder}
            />
            {localName(map.mode, i18n.language)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SelectedMap;
