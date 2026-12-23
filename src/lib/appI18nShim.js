// Stands in for revu-app's src/i18n.js when website code imports app components (via @app).
// The app's own file would re-init the shared i18next instance and wipe the website's strings;
// instead we reuse the website instance and add the app's strings underneath (website keys win).
import i18n, { SUPPORTED_LANGUAGES } from "../i18n";
import appEn from "../../../revu-app/src/locales/en.json";
import appFr from "../../../revu-app/src/locales/fr.json";

i18n.addResourceBundle("en", "translation", appEn, true, false);
i18n.addResourceBundle("fr", "translation", appFr, true, false);

export { SUPPORTED_LANGUAGES };

export const systemLanguage = () => {
  const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
  const match = (navigator.languages ?? [navigator.language])
    .map((l) => l?.slice(0, 2).toLowerCase())
    .find((l) => codes.includes(l));
  return match ?? "en";
};

export const currentLocale = () => i18n.resolvedLanguage || "en";

export default i18n;
