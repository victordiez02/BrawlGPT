import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import HelpDialog from "./HelpDialog";

const Header = () => {
  const { t, i18n } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();
  const { pathname } = useLocation();
  const isDark = resolvedTheme === "dark";
  const language = i18n.language === "es" ? "es" : "en";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-4">
        {/* La portada ya tiene el logo en grande. */}
        {pathname !== "/" && (
          <Link to="/" aria-label={t("back_to_home")}>
            <img src="/resources/Logo.webp" alt="BrawlGPT" className="h-11" />
          </Link>
        )}
        <span className="flex-1" />
        <HelpDialog />
        <HeaderButton
          label={t("toggle_language")}
          onClick={() => i18n.changeLanguage(language === "es" ? "en" : "es")}
        >
          <img
            src={`/flags/${language}.svg`}
            alt=""
            className="w-5 rounded-sm"
          />
          {language.toUpperCase()}
        </HeaderButton>
        <HeaderButton
          label={t("toggle_theme")}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun /> : <Moon />}
        </HeaderButton>
      </div>
    </header>
  );
};

const HeaderButton = ({
  label,
  ...props
}: ComponentProps<typeof Button> & { label: string }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" aria-label={label} {...props} />
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export default Header;
