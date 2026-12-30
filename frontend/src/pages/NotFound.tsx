import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <main className="arena flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <img src="/resources/IconoApp.png" alt="" className="size-28" />
      <h1 className="mt-6 text-4xl sm:text-5xl">{t("not_found_title")}</h1>
      <p className="mt-3 text-white/85">{t("not_found_desc")}</p>
      <Button asChild variant="primary" size="lg" className="mt-7">
        <Link to="/">{t("back_to_home")}</Link>
      </Button>
    </main>
  );
};

export default NotFound;
