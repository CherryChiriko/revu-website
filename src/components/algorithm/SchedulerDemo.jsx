import { useState } from "react";
import { useTranslation } from "react-i18next";
// The app's own scheduler, so this demo can't drift from what Revu really does.
import { computeReview, TARGET_RETENTION } from "@app/utils/srs";
import { useTheme } from "../../context/ThemeContext";
import { formatDays, formatNumber, formatPercent } from "../../lib/format";
import RecallChart from "./RecallChart";

export const RATINGS = ["again", "hard", "good", "easy"];
const START = new Date("2026-01-01T09:00:00Z");
const MAX_REVIEWS = 7;

// Rates one card repeatedly, always on the day it comes due.
const simulate = (ratings) => {
  let card = {};
  let now = START;
  let day = 0;
  return ratings.map((rating) => {
    card = { ...card, ...computeReview(card, rating, now) };
    now = new Date(card.due_date);
    const review = {
      rating,
      day,
      gap: card.review_interval,
      stability: card.stability,
      difficulty: card.difficulty,
    };
    day += review.gap;
    return review;
  });
};

export default function SchedulerDemo() {
  const { theme } = useTheme();
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const [ratings, setRatings] = useState(["good", "good", "good"]);

  const reviews = simulate(ratings);
  const last = reviews[reviews.length - 1];
  const full = ratings.length >= MAX_REVIEWS;
  const secondaryButton = `rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none focus:outline-none ${theme.surfaceBorder} ${theme.textPrimary} ${theme.textHover} ${theme.ringFocus}`;

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-8 ${theme.cardBorder} ${theme.cardBg}`}
    >
      <p aria-live="polite" className={`mb-4 font-semibold ${theme.textPrimary}`}>
        {last
          ? t("algorithm.demo.next", { time: formatDays(last.gap, lang) })
          : t("algorithm.demo.newCard")}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {RATINGS.map((rating) => (
          <button
            key={rating}
            type="button"
            disabled={full}
            onClick={() => setRatings([...ratings, rating])}
            className={`rounded-2xl border px-3 py-3 text-center transition-colors hover:border-indigo-500 disabled:opacity-40 disabled:pointer-events-none focus:outline-none ${theme.surface} ${theme.surfaceBorder} ${theme.ringFocus}`}
          >
            <span className={`block font-semibold ${theme.textPrimary}`}>
              {t(`algorithm.ratings.${rating}.name`)}
            </span>
            <span className={`block text-xs mt-1 ${theme.textSecondary}`}>
              {formatDays(simulate([...ratings, rating]).at(-1).gap, lang)}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!last}
          onClick={() => setRatings(ratings.slice(0, -1))}
          className={secondaryButton}
        >
          {t("algorithm.demo.undo")}
        </button>
        <button
          type="button"
          disabled={!last}
          onClick={() => setRatings([])}
          className={secondaryButton}
        >
          {t("algorithm.demo.reset")}
        </button>
        {full && (
          <span className={`text-sm ${theme.textSecondary}`}>
            {t("algorithm.demo.full")}
          </span>
        )}
      </div>

      {last && (
        <>
          <h3 className={`mt-8 mb-2 text-sm font-semibold ${theme.textPrimary}`}>
            {t("algorithm.demo.chartTitle")}
          </h3>
          <RecallChart reviews={reviews} target={TARGET_RETENTION} />
          <p className={`mt-2 text-xs ${theme.textSecondary}`}>
            {t("algorithm.demo.chartNote", {
              percent: formatPercent(TARGET_RETENTION, lang),
            })}
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className={`w-full text-xs sm:text-sm text-left ${theme.textSecondary}`}>
              <thead>
                <tr>
                  {["review", "rating", "difficulty", "gap"].map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className={`py-2 pr-2 sm:pr-4 font-semibold ${theme.textPrimary}`}
                    >
                      {t(`algorithm.demo.columns.${col}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {reviews.map((r, i) => (
                  <tr key={i} className={`border-t ${theme.cardBorder}`}>
                    <td className="py-2 pr-2 sm:pr-4">{formatNumber(i + 1, lang)}</td>
                    <td className="py-2 pr-2 sm:pr-4">
                      {t(`algorithm.ratings.${r.rating}.name`)}
                    </td>
                    <td className="py-2 pr-2 sm:pr-4">
                      {formatNumber(Math.round(r.difficulty * 10) / 10, lang)}
                    </td>
                    <td className="py-2 pr-2 sm:pr-4">{formatDays(r.gap, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
