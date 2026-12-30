import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { findBrawler } from "@/lib/brawlers";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
      <img
        src={findBrawler("Spike")!.model}
        alt=""
        className="h-64 origin-bottom animate-breathe"
      />
      <h1 className="-rotate-2 text-5xl">{t("not_found_title")}</h1>
      <p className="text-lg">{t("not_found_desc")}</p>
      <Button asChild variant="primary" size="lg">
        <Link to="/">{t("back_to_home")}</Link>
      </Button>
    </main>
  );
};

export default NotFound;
