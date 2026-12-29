import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";
import { es } from "./es";

const STORAGE_KEY = "brawlgpt:lang";

const language =
  localStorage.getItem(STORAGE_KEY) ?? navigator.language.slice(0, 2);

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
  },
  lng: language === "es" ? "es" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

// Después de `init`, para guardar solo el idioma que elige el usuario.
i18n.on("languageChanged", (lng) => localStorage.setItem(STORAGE_KEY, lng));

export default i18n;
