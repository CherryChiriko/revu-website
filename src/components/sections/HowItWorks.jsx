import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";
import { DEMOS } from "../demos/StudyModeDemo";

// One tab per study mode in the app. The demo plays by itself and moves on to the next
// mode when it finishes; clicking a tab jumps to that mode.
const MODES = ["flip", "type", "quiz", "write", "character"];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0); // remounts the demo so a re-click replays it
  const { t } = useTranslation();
  const theme = useTheme();

  const select = (idx) => {
    setActive(idx);
    setRun((r) => r + 1);
  };
  const next = () => select((active + 1) % MODES.length);

  const Demo = DEMOS[MODES[active]];

  return (
    <section id="how" className="relative py-20 px-6 max-w-7xl mx-auto overflow-hidden scroll-mt-20">
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className={`text-xs uppercase tracking-[0.25em] font-bold mb-3 ${theme.textAccent}`}>
          {t("how.eyebrow")}
        </h2>
        <p className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${theme.textPrimary}`}>
          {t("how.title")}
        </p>
        <p className={`mt-4 text-base ${theme.textSecondary}`}>{t("how.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 flex flex-col gap-3" role="tablist" aria-label={t("how.eyebrow")}>
          {MODES.map((mode, idx) => {
            const isActive = active === idx;
            return (
              <button
                key={mode}
                role="tab"
                aria-selected={isActive}
                aria-controls="how-demo"
                onClick={() => select(idx)}
                className={`text-start px-5 py-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                  isActive
                    ? `${theme.cardBg} border-indigo-500/60 shadow-[0_0_30px_rgba(99,102,241,0.15)]`
                    : `${theme.cardBorder} opacity-70 hover:opacity-100`
                }`}
              >
                {isActive && (
                  <div className="absolute start-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-purple-500" />
                )}
                <div className="flex items-center justify-between gap-3">
                  <h3 className={`text-lg font-bold ${theme.textPrimary}`}>
                    {t(`how.modes.${mode}.title`)}
                  </h3>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold border border-indigo-500/30 text-indigo-400 whitespace-nowrap">
                    {t(`how.modes.${mode}.badge`)}
                  </span>
                </div>
                {isActive && (
                  <p className={`mt-2 text-sm leading-relaxed ${theme.textSecondary}`}>
                    {t(`how.modes.${mode}.description`)}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <div
          id="how-demo"
          role="tabpanel"
          aria-live="polite"
          className={`lg:col-span-7 h-[420px] rounded-3xl border ${theme.cardBorder} flex items-center justify-center`}
        >
          <Demo key={`${MODES[active]}-${run}`} onDone={next} />
        </div>
      </div>
    </section>
  );
}
