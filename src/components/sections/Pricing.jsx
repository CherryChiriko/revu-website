// src/components/Pricing.jsx
import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faBolt } from "@fortawesome/free-solid-svg-icons";
import {
  plans,
  CURRENCY,
  ANNUAL_SAVINGS,
} from "../data/pricesData";
import { useTranslation } from "react-i18next";
import { formatPrice, formatPercent } from "../../lib/format";
import { useTheme } from "../../context/ThemeContext";
import SegmentedControl from "../ui/SegmentedControl";

const APP_URL = import.meta.env.VITE_APP_URL || "https://revu-6c99e.web.app";

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(true);
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const lng = i18n.resolvedLanguage;

  const handleSelectPlan = (planId) => {
    const cycle = isAnnual ? "annual" : "monthly";
    const params = new URLSearchParams({ plan: planId, cycle });
    // Full redirect to the app subdomain — this is a separate deploy,
    // not an in-app route, so use window.location, not react-router.
    window.location.href = `${APP_URL}/signup?${params.toString()}`;
  };

  return (
    <section
      id="pricing"
      className="relative py-28 px-6 max-w-7xl mx-auto overflow-hidden select-none"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-indigo-600/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2
          className={`text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] ${theme.textPrimary}`}
        >
          {t("pricing.titleStart")}{" "}
          <span className={`${theme.textHighlight} block`}>
            {t("pricing.titleHighlight")}
          </span>
        </h2>

        <p
          className={`mt-6 text-lg sm:text-xl leading-relaxed font-normal ${theme.textSecondary}`}
        >
          {t("pricing.subtitle")}
        </p>

        <div className="mt-8 flex justify-center">
          <SegmentedControl
            value={isAnnual ? "annual" : "monthly"}
            onChange={(val) => setIsAnnual(val === "annual")}
            options={[
              { value: "monthly", label: t("pricing.monthly") },
              {
                value: "annual",
                label: t("pricing.annual"),
                badge: t("pricing.save", {
                  percent: formatPercent(ANNUAL_SAVINGS, lng),
                }),
              },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {plans.map((plan) => {
          const currentPrice = formatPrice(
            isAnnual ? plan.priceAnnual : plan.priceMonthly,
            CURRENCY,
            lng,
          );
          const tp = (key, opts) => t(`plans.${plan.id}.${key}`, opts);

          const cardBgClass = plan.highlighted
            ? `${theme.cardBg} border-2 border-indigo-500 shadow-2xl shadow-indigo-500/20 lg:-translate-y-2`
            : `${theme.cardBg} border ${theme.cardBorder} hover:border-indigo-500/30`;

          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-8 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between overflow-hidden ${cardBgClass}`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
              )}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className={`text-xl font-bold ${theme.textPrimary}`}>
                    {tp("name")}
                  </h3>
                  <span
                    className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full border ${
                      plan.highlighted
                        ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400"
                        : `${theme.surface} ${theme.surfaceBorder} ${theme.textSecondary}`
                    }`}
                  >
                    {tp("badge")}
                  </span>
                </div>

                <p
                  className={`text-xs ${theme.textSecondary} leading-relaxed min-h-[36px]`}
                >
                  {tp("description")}
                </p>

                <div className="my-6 flex flex-wrap items-baseline gap-x-2">
                  <span
                    className={`text-5xl lg:text-4xl xl:text-5xl font-extrabold ${theme.textPrimary} tracking-tight whitespace-nowrap`}
                  >
                    {currentPrice}
                  </span>
                  <span
                    className={`text-xs ${theme.textSecondary} font-medium`}
                  >
                    {t(
                      plan.period === "one-time"
                        ? "pricing.oneTime"
                        : isAnnual && plan.priceAnnual > 0
                          ? "pricing.perYear"
                          : "pricing.perMonth",
                    )}
                  </span>
                  {plan.id === "pro" && isAnnual && (
                    <span className={`w-full mt-2 text-xs ${theme.textSecondary}`}>
                      {t("plans.modal.equivalent", {
                        price: formatPrice(plan.priceAnnual / 12, CURRENCY, lng),
                      })}
                    </span>
                  )}
                </div>

                <div className={`border-t ${theme.cardBorder} pt-6 mb-8`}>
                  <p
                    className={`text-xs font-bold ${theme.textPrimary} uppercase tracking-wider mb-4`}
                  >
                    {t("pricing.included")}
                  </p>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature.key}
                        className={`flex items-start gap-3 text-sm ${theme.textSecondary}`}
                      >
                        <div
                          className={`shrink-0 mt-0.5 w-4 h-4 rounded-full flex items-center justify-center border ${
                            plan.highlighted
                              ? "bg-indigo-500/15 border-indigo-500/30"
                              : "bg-indigo-500/10 border-indigo-500/20"
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={faCheck}
                            className={`w-2.5 h-2.5 ${theme.textAccent}`}
                          />
                        </div>
                        <span>
                          {tp(
                            `features.${feature.key}`,
                            feature.count != null
                              ? { count: feature.count }
                              : undefined,
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                onClick={() => handleSelectPlan(plan.id)}
                className={`w-full py-4 px-4 rounded-full text-sm text-center font-semibold transition-all duration-300 flex items-center justify-center space-x-2 ${
                  plan.highlighted
                    ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] text-white hover:bg-right shadow-[0_0_25px_rgba(124,108,240,0.4)] hover:scale-[1.02]"
                    : `${theme.surface} border ${theme.surfaceBorder} ${theme.textPrimary} ${theme.textHover}`
                }`}
              >
                <span>{tp("cta")}</span>
                {plan.highlighted && (
                  <FontAwesomeIcon icon={faBolt} className="w-3.5 h-3.5 ms-1" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
