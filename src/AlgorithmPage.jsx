import { useTranslation } from "react-i18next";
import { TARGET_RETENTION } from "@app/utils/srs";
import Background from "./context/Background";
import { useTheme } from "./context/ThemeContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import FinalCTA from "./components/sections/FinalCTA";
import ScrollToTop from "./components/ui/ScrollToTop";
import SchedulerDemo, { RATINGS } from "./components/algorithm/SchedulerDemo";
import { formatPercent } from "./lib/format";

const NUMBERS = ["recall", "stability", "difficulty"];
const DETAILS = ["timing", "spread", "known", "weak", "mastery", "defaults"];

function Section({ title, intro, children }) {
  const { theme } = useTheme();
  return (
    <section className="mt-20">
      <h2
        className={`text-2xl sm:text-3xl font-bold tracking-tight ${theme.textPrimary}`}
      >
        {title}
      </h2>
      {intro && (
        <p className={`mt-4 mb-8 max-w-2xl leading-relaxed ${theme.textSecondary}`}>
          {intro}
        </p>
      )}
      {children}
    </section>
  );
}

export default function AlgorithmPage() {
  const { theme } = useTheme();
  const { t: translate, i18n } = useTranslation();
  const percent = formatPercent(TARGET_RETENTION, i18n.resolvedLanguage);
  // Solid backing keeps small text readable over the animated background.
  const panel = `rounded-3xl border p-6 sm:p-8 ${theme.cardBorder} ${theme.cardBg}`;
  const t = (key) => translate(`algorithm.${key}`, { percent });

  return (
    <div className="min-h-screen">
      <Background>
        <Navbar />
        <main>
          <article className="relative max-w-4xl mx-auto px-6 pt-20 pb-12">
            <h1
              className={`text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] ${theme.textPrimary}`}
            >
              {t("titleStart")}{" "}
              <span className={theme.textHighlight}>{t("titleHighlight")}</span>
            </h1>
            <p
              className={`mt-6 max-w-2xl text-lg leading-relaxed ${theme.textSecondary}`}
            >
              {t("lead")}
            </p>

            <Section title={t("numbers.title")} intro={t("numbers.intro")}>
              <dl className={`grid md:grid-cols-3 gap-8 ${panel}`}>
                {NUMBERS.map((id) => (
                  <div key={id}>
                    <dt className={`text-lg font-bold ${theme.textPrimary}`}>
                      {t(`numbers.${id}.name`)}
                    </dt>
                    <dd
                      className={`mt-2 text-sm leading-relaxed ${theme.textSecondary}`}
                    >
                      {t(`numbers.${id}.description`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section title={t("demo.title")} intro={t("demo.intro")}>
              <SchedulerDemo />
            </Section>

            <Section title={t("ratings.title")} intro={t("ratings.intro")}>
              <dl className={panel}>
                {RATINGS.map((id) => (
                  <div
                    key={id}
                    className={`grid sm:grid-cols-[8rem_1fr] gap-1 sm:gap-6 py-4 border-t first:border-t-0 first:pt-0 last:pb-0 ${theme.cardBorder}`}
                  >
                    <dt className={`font-bold ${theme.textPrimary}`}>
                      {t(`ratings.${id}.name`)}
                    </dt>
                    <dd className={`leading-relaxed ${theme.textSecondary}`}>
                      {t(`ratings.${id}.description`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section title={t("details.title")}>
              <dl className={`mt-8 grid md:grid-cols-2 gap-x-12 gap-y-8 ${panel}`}>
                {DETAILS.map((id) => (
                  <div key={id}>
                    <dt className={`font-bold ${theme.textPrimary}`}>
                      {t(`details.${id}.name`)}
                    </dt>
                    <dd
                      className={`mt-2 text-sm leading-relaxed ${theme.textSecondary}`}
                    >
                      {t(`details.${id}.description`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section title={t("formula.title")} intro={t("formula.intro")}>
              <p
                className={`overflow-x-auto rounded-2xl border px-6 py-5 font-mono whitespace-nowrap ${theme.cardBorder} ${theme.cardBg} ${theme.textPrimary}`}
              >
                R = (1 + 0.98 × t / S)<sup>−0.154</sup>
              </p>
              <p
                className={`mt-4 max-w-2xl text-sm leading-relaxed ${theme.textSecondary}`}
              >
                {t("formula.legend")}{" "}
                <a
                  href="https://github.com/open-spaced-repetition/ts-fsrs"
                  target="_blank"
                  rel="noreferrer"
                  className={`underline underline-offset-4 ${theme.textAccent}`}
                >
                  {t("formula.source")}
                </a>
              </p>
            </Section>
          </article>
          <FinalCTA />
        </main>
        <Footer />
        <ScrollToTop />
      </Background>
    </div>
  );
}
