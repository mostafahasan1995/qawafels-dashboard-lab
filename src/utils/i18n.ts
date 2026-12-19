import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./i18n/en.json";
import ar from "./i18n/ar.json";

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

const getInitialLanguage = () => {
  const stored = localStorage.getItem("language");
  if (stored) return stored;
  localStorage.setItem("language", "ar");
  return "ar";
};

const syncDocumentDirection = (lng: string) => {
  if (typeof document === "undefined") return;
  const isArabic = lng === "ar";
  document.documentElement.lang = isArabic ? "ar" : "en";
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
};

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  interpolation: {
    escapeValue: false,
  },
  fallbackLng: "ar",
});

syncDocumentDirection(i18n.language);
i18n.on("languageChanged", (lng) => {
  localStorage.setItem("language", lng);
  syncDocumentDirection(lng);
});

export default i18n;
