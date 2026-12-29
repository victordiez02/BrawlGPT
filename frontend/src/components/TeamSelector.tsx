/** @jsxImportSource react */
import React from "react";
import { useTranslation } from "react-i18next";

interface TeamSelectorProps {
  firstPick: "blue" | "red";
  onSelectFirstPick: (team: "blue" | "red") => void;
}

const TeamSelector: React.FC<TeamSelectorProps> = ({
  firstPick,
  onSelectFirstPick,
}) => {
  const { t } = useTranslation();

  return (
    <div className="w-full animate-slide-in">
      <label className="mb-4 block text-center font-display text-sm font-medium text-foreground">
        {t("who_picks_first")}
      </label>

      <div className="flex w-full flex-col items-center space-y-4">
        <button
          onClick={() => onSelectFirstPick("blue")}
          className={`glass-card w-full max-w-xs rounded-xl px-6 py-4 transition-all duration-200 ${
            firstPick === "blue"
              ? "shadow-sticker ring-4 ring-brawl-blue"
              : "opacity-90 hover:-translate-y-0.5 hover:shadow-sticker-sm"
          }`}
        >
          <div className="flex items-center justify-center gap-3">
            <div className="h-6 w-6 rounded-full border-2 border-foreground bg-brawl-blue"></div>
            <span className="font-brawl text-lg font-medium">
              {t("blue_team")}
            </span>
          </div>
        </button>

        <button
          onClick={() => onSelectFirstPick("red")}
          className={`glass-card w-full max-w-xs rounded-xl px-6 py-4 transition-all duration-200 ${
            firstPick === "red"
              ? "shadow-sticker ring-4 ring-brawl-red"
              : "opacity-90 hover:-translate-y-0.5 hover:shadow-sticker-sm"
          }`}
        >
          <div className="flex items-center justify-center gap-3">
            <div className="h-6 w-6 rounded-full border-2 border-foreground bg-brawl-red"></div>
            <span className="font-brawl text-lg font-medium">
              {t("red_team")}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default TeamSelector;
