import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { headerTraces } from "@/lib/circuits";
import CircuitField from "./CircuitField";
import HelpDialog from "./HelpDialog";
import { LineLogo } from "./Logo";

const Header = () => {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const language = i18n.language === "es" ? "es" : "en";

  return (
    <header className="bar relative z-40 shrink-0 border-b-[3px] shadow-[0_3px_0_hsl(var(--ink)/0.35)]">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4">
        {/* La portada ya tiene el logo en grande. */}
        {pathname !== "/" && (
          <Link to="/" aria-label={t("back_to_home")}>
            <LineLogo className="h-9 sm:h-10" />
          </Link>
        )}
        {/* Sobre la barra negra, el cable va en gris. */}
        <CircuitField
          draw={headerTraces}
          width={5}
          isLong
          className="mx-2 h-full w-0 min-w-0 flex-1 text-steel"
        />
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
      <Button aria-label={label} {...props} />
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export default Header;
