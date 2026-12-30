import { useTranslation } from "react-i18next";

const LINK = "underline-offset-4 hover:text-white hover:underline";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bar relative z-40 shrink-0 border-t-[3px]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-1 px-4 py-2 text-center text-xs text-white/75 sm:justify-between sm:text-left">
        <p>{t("footer_disclaimer")}</p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-1">
          <span>{t("footer_developer")}</span>
          <a href="mailto:victordiezrecio@gmail.com" className={LINK}>
            {t("footer_contact")}
          </a>
          <a
            href="https://github.com/victordiez02/BrawlGPT"
            target="_blank"
            rel="noreferrer"
            className={LINK}
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
