import React from "react";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";

interface BrawlerSearchProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  placeholder?: string;
}

const BrawlerSearch: React.FC<BrawlerSearchProps> = ({
  searchTerm,
  onSearchChange,
  placeholder,
}) => {
  const { t } = useTranslation();

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <Search size={16} className="text-muted-foreground" />
      </div>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="block w-full rounded-lg border-2 border-foreground bg-card py-2 pl-10 pr-3 leading-5 text-foreground transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        placeholder={placeholder || t("search_brawlers")}
      />
    </div>
  );
};

export default BrawlerSearch;
