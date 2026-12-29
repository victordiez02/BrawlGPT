import { type ComponentProps } from "react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { Moon, Sun } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import HelpDialog from "./HelpDialog";

interface ToolbarProps {
  showHelp?: boolean;
}

const Toolbar = ({ showHelp = false }: ToolbarProps) => {
  const { t, i18n } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const language = i18n.language === "es" ? "es" : "en";

  return (
    <div className="fixed right-4 top-4 z-50 flex items-center gap-2">
      {showHelp && <HelpDialog />}
      <ToolbarButton
        label={t("toggle_language")}
        onClick={() => i18n.changeLanguage(language === "es" ? "en" : "es")}
      >
        <img src={`/flags/${language}.svg`} alt="" className="w-6 rounded-sm" />
        <span className="text-xs font-extrabold uppercase">{language}</span>
      </ToolbarButton>
      <ToolbarButton
        label={t("toggle_theme")}
        onClick={() => setTheme(isDark ? "light" : "dark")}
      >
        {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </ToolbarButton>
    </div>
  );
};

const ToolbarButton = ({
  label,
  ...props
}: ComponentProps<"button"> & { label: string }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button type="button" className="btn-hud" aria-label={label} {...props} />
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export default Toolbar;
