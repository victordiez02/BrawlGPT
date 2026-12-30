import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { findBrawler } from "@/lib/brawlers";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <div className="flex min-h-full flex-col items-center justify-center gap-5 px-6 py-6 text-center">
        <img
          src={findBrawler("Spike")!.model}
          alt=""
          className="h-[min(16rem,32dvh)] origin-bottom animate-breathe"
        />
        <h1 className="-rotate-2 text-5xl">{t("not_found_title")}</h1>
        <p className="text-lg">{t("not_found_desc")}</p>
        <Button asChild variant="primary" size="lg">
          <Link to="/">{t("back_to_home")}</Link>
        </Button>
      </div>
    </Layout>
  );
};

export default NotFound;
