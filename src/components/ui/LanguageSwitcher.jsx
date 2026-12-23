// src/components/ui/LanguageSwitcher.jsx
import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";
import { SUPPORTED_LANGUAGES } from "../../i18n";

export default function LanguageSwitcher({ className = "" }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const current = i18n.resolvedLanguage;

  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className={`inline-flex shrink-0 items-center rounded-full border p-0.5 text-xs font-bold ${theme.surfaceBorder} ${className}`}
    >
      {SUPPORTED_LANGUAGES.map(({ code, label, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={name}
          aria-label={name}
          aria-pressed={current === code}
          onClick={() => i18n.changeLanguage(code)}
          className={`px-2.5 py-1 rounded-full transition-colors ${
            current === code
              ? "bg-indigo-600 text-white"
              : `${theme.textSecondary} ${theme.textHover}`
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
