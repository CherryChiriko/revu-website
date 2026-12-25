import { useTranslation } from "react-i18next";
import Background from "./context/Background";
import { useTheme } from "./context/ThemeContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ScrollToTop from "./components/ui/ScrollToTop";
import { FREE_IMPORT_LIMIT } from "./components/data/pricesData";
import {
  OPERATOR,
  COUNTRY,
  CONTACT_EMAIL,
  ISSUES_URL,
  LAST_UPDATED,
} from "./config/legal";
import useScrollToHash from "./hooks/useScrollToHash";

// Section ids double as the #anchors the footer links to. Text: legal.sections.<id> in src/locales.
const SECTIONS = ["support", "faq", "delete-account", "terms", "privacy", "cookies"];

function Contact() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const link = `underline underline-offset-4 break-words ${theme.textAccent}`;

  return (
    <dl className="mt-6 grid sm:grid-cols-2 gap-8">
      <div>
        <dt className={`font-bold ${theme.textPrimary}`}>{t("legal.contact.email")}</dt>
        <dd className={`mt-2 leading-relaxed ${theme.textSecondary}`}>
          <p>{t("legal.contact.emailHint")}</p>
          <p className="mt-2">
            {CONTACT_EMAIL ? (
              <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                {CONTACT_EMAIL}
              </a>
            ) : (
              <mark>[contact email]</mark>
            )}
          </p>
        </dd>
      </div>
      <div>
        <dt className={`font-bold ${theme.textPrimary}`}>{t("legal.contact.bugs")}</dt>
        <dd className={`mt-2 leading-relaxed ${theme.textSecondary}`}>
          <p>{t("legal.contact.bugsHint")}</p>
          <p className="mt-2">
            <a href={ISSUES_URL} target="_blank" rel="noreferrer" className={link}>
              {t("legal.contact.bugsLink")}
            </a>
          </p>
        </dd>
      </div>
    </dl>
  );
}

// Highlights the [placeholders] left by empty values in config/legal.js.
const withPlaceholders = (text) =>
  text
    .split(/(\[[^\]]+\])/)
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));

export default function LegalPage() {
  const { theme } = useTheme();
  const { t, i18n } = useTranslation();
  useScrollToHash();

  const sections = t("legal.sections", {
    returnObjects: true,
    operator: OPERATOR || "[operator name]",
    country: COUNTRY || "[country]",
    importLimit: FREE_IMPORT_LIMIT,
  });
  const updated = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(LAST_UPDATED));

  return (
    <div className="min-h-screen">
      <Background>
        <Navbar />
        <main className="relative max-w-4xl mx-auto px-6 pt-20 pb-20">
          <h1
            className={`text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] ${theme.textPrimary}`}
          >
            {t("legal.title")}
          </h1>
          <p className={`mt-6 max-w-2xl text-lg leading-relaxed ${theme.textSecondary}`}>
            {t("legal.lead")}
          </p>
          <p className={`mt-2 text-sm ${theme.textSecondary}`}>
            {t("legal.updated", { date: updated })}
          </p>

          <nav aria-label={t("legal.onThisPage")} className="mt-8">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 font-medium">
              {SECTIONS.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={`underline underline-offset-4 ${theme.textAccent}`}
                  >
                    {sections[id].title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {SECTIONS.map((id) => {
            const { title, intro, items = [] } = sections[id];
            return (
              // scroll-mt clears the sticky navbar; the panel keeps text readable over the background.
              <section
                key={id}
                id={id}
                className={`mt-12 scroll-mt-24 rounded-3xl border p-6 sm:p-10 ${theme.cardBorder} ${theme.cardBg}`}
              >
                <h2
                  className={`text-2xl sm:text-3xl font-bold tracking-tight ${theme.textPrimary}`}
                >
                  {title}
                </h2>
                {intro && (
                  <p className={`mt-4 max-w-2xl leading-relaxed ${theme.textSecondary}`}>
                    {withPlaceholders(intro)}
                  </p>
                )}
                {id === "support" && <Contact />}
                {items.map((item) => (
                  <div key={item.title} className="mt-8 max-w-2xl">
                    <h3 className={`font-bold ${theme.textPrimary}`}>{item.title}</h3>
                    {item.text?.map((paragraph) => (
                      <p
                        key={paragraph}
                        className={`mt-2 leading-relaxed ${theme.textSecondary}`}
                      >
                        {withPlaceholders(paragraph)}
                      </p>
                    ))}
                    {item.list && (
                      <ul
                        className={`mt-2 list-disc ps-5 space-y-2 leading-relaxed ${theme.textSecondary}`}
                      >
                        {item.list.map((entry) => (
                          <li key={entry}>{entry}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            );
          })}
        </main>
        <Footer />
        <ScrollToTop />
      </Background>
    </div>
  );
}
