// src/i18n.js — i18next setup. To add a language: create src/locales/<code>.json,
// import it below, and add it to `resources` and SUPPORTED_LANGUAGES.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
// Plan names, descriptions and features are the app's own copy (plans.*).
import appEn from "@app/locales/en.json";
import appFr from "@app/locales/fr.json";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "fr", label: "FR", name: "Français" },
];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: { ...en, plans: appEn.plans } },
      fr: { translation: { ...fr, plans: appFr.plans } },
    },
    fallbackLng: "en",
    supportedLngs: SUPPORTED_LANGUAGES.map((l) => l.code),
    nonExplicitSupportedLngs: true, // fr-CA, fr-BE → fr
    load: "languageOnly",
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      lookupLocalStorage: "revu.lang",
      caches: ["localStorage"],
    },
    returnNull: false,
  });

const syncHtmlLang = (lng) => {
  document.documentElement.lang = lng;
  document.documentElement.dir = i18n.dir(lng);
  document.title = i18n.t(
    document.documentElement.dataset.titleKey || "meta.title",
  );
};
syncHtmlLang(i18n.resolvedLanguage || "en");
i18n.on("languageChanged", (lng) => syncHtmlLang(i18n.resolvedLanguage || lng));

export default i18n;
