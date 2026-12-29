import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <div className="app-shell flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-center">
      <img
        src="/resources/IconoApp.png"
        alt=""
        className="drop-bs-lg size-32 animate-bs-float"
      />
      <h1 className="text-stroke-thick drop-bs-lg animate-comic-pop text-[140px] leading-none text-primary sm:text-[180px]">
        404
      </h1>
      <div className="glass-panel max-w-md animate-fade-in px-6 py-4">
        <p className="font-brawl text-2xl uppercase text-primary">
          {t("not_found_title")}
        </p>
        <p className="mt-1 text-foreground/85">{t("not_found_desc")}</p>
      </div>
      <Button asChild variant="ai" size="lg" className="bs-shine">
        <Link to="/">
          <Home />
          {t("back_to_home")}
        </Link>
      </Button>
    </div>
  );
};

export default NotFound;
