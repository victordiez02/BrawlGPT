import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const Header = () => {
  const { t } = useTranslation();

  return (
    <header className="my-6 flex justify-center px-4">
      <Link
        to="/"
        className="transition-transform hover:-translate-y-0.5"
        aria-label={t("back_to_home")}
      >
        <img
          src="/resources/Logo.png"
          alt="BrawlGPT"
          className="drop-bs h-16 w-auto sm:h-20 md:h-24"
        />
      </Link>
    </header>
  );
};

export default Header;
