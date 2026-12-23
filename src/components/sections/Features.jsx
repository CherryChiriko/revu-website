// src/components/sections/Features.jsx
import React from "react";
import { useTheme } from "../../context/ThemeContext";
import { featuresData } from "../data/featuresData";
import Card from "../ui/Card";
import { useTranslation } from "react-i18next";
import { formatPercent } from "../../lib/format";

export default function Features() {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const lng = i18n.resolvedLanguage;

  return (
    <section
      id="features"
      className="relative py-28 px-6 max-w-7xl mx-auto overflow-hidden select-none"
    >
      {/* Background Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/10 blur-[140px] pointer-events-none rounded-full" />

      {/* Header Section */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2
          className={`text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] ${theme.textPrimary}`}
        >
          {t("features.titleStart")}{" "}
          <span className={theme.textHighlight}>{t("features.titleHighlight")}</span>
        </h2>

        <p
          className={`mt-6 text-lg sm:text-xl leading-relaxed font-normal ${theme.textSecondary}`}
        >
          {t("features.subtitle")}
        </p>
      </div>

      {/* Asymmetric Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {featuresData.map((feature) => (
          <Card
            key={feature.id}
            feature={{
              ...feature,
              badge: t(`features.items.${feature.id}.badge`),
              title: t(`features.items.${feature.id}.title`),
              description: t(`features.items.${feature.id}.description`, {
                percent: formatPercent(0.9, lng),
              }),
            }}
          />
        ))}
      </div>
    </section>
  );
}
