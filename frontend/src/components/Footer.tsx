import { useTranslation } from "react-i18next";

const LINK = "underline-offset-4 hover:text-foreground hover:underline";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-6 text-sm text-muted-foreground">
        <p>{t("footer_disclaimer")}</p>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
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
