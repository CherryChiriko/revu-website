import React, { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleInfo,
  faLayerGroup,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";
import { useTranslation } from "react-i18next";
import { FREE_IMPORT_LIMIT } from "../data/pricesData";

// Importing happens in the app: it asks the user to sign in if needed, shows the free plan
// limit for their account, then adds the deck.
const APP_URL = import.meta.env.VITE_APP_URL || "https://revu-6c99e.web.app";
const PAGE = 30;

// strip characters that have meaning in PostgREST filter syntax
const cleanQuery = (q) => q.trim().replace(/[,()%*\\]/g, "");

export default function DeckMarketplace() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [decks, setDecks] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState(null); // null = all
  const [query, setQuery] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const request = useRef(0); // ignore answers that arrive after a newer search

  const load = async (offset = 0) => {
    const id = ++request.current;
    const q = cleanQuery(query);
    let req = supabase
      .from("decks")
      .select("id, name, description, language, cards_count, is_official")
      .eq("is_public", true)
      .order("is_official", { ascending: false })
      .order("name")
      .range(offset, offset + PAGE); // one extra row tells us if there's another page
    if (language) req = req.eq("language", language);
    if (q) req = req.or(`name.ilike.%${q}%,language.ilike.%${q}%`);

    const { data, error } = await req;
    if (id !== request.current) return;
    if (error) return setStatus("error");

    const rows = data.slice(0, PAGE);
    setHasMore(data.length > PAGE);
    setDecks((prev) => (offset ? [...prev, ...rows] : rows));
    // Languages found so far, so the filter doesn't shrink when it is used
    setLanguages((prev) =>
      [...new Set([...prev, ...rows.map((d) => d.language)])]
        .filter(Boolean)
        .sort(),
    );
    setStatus("ready");
  };

  useEffect(() => {
    const timer = setTimeout(() => load(), query ? 250 : 0);
    return () => clearTimeout(timer);
  }, [query, language]); // eslint-disable-line react-hooks/exhaustive-deps

  const isFiltered = Boolean(query || language);

  return (
    <section
      id="decks"
      className="relative py-28 px-6 max-w-7xl mx-auto overflow-hidden scroll-mt-10"
    >
      {/* Background Accent Glow */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[300px] bg-purple-600/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="relative text-center max-w-3xl mx-auto mb-10">
        <h2
          className={`text-4xl sm:text-6xl font-extrabold ${theme.textPrimary} tracking-tight leading-[1.1]`}
        >
          {t("decks.titleStart")}{" "}
          <span className={theme.textHighlight}>
            {t("decks.titleHighlight")}
          </span>
        </h2>
        <p className={`mt-6 text-lg ${theme.textSecondary} leading-relaxed`}>
          {t("decks.subtitle")}
        </p>
      </div>

      <div className="relative flex flex-col items-center gap-4 mb-8">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("decks.searchPlaceholder")}
          aria-label={t("decks.searchLabel")}
          className={`w-full max-w-md px-4 py-3 rounded-full border text-sm bg-transparent focus:outline-none focus:border-indigo-500 ${theme.surfaceBorder} ${theme.textPrimary}`}
        />
        {languages.length > 1 && (
          <div
            className="flex flex-wrap justify-center gap-2"
            role="group"
            aria-label={t("decks.filterLabel")}
          >
            {[null, ...languages].map((lang) => (
              <button
                key={lang ?? "all"}
                type="button"
                aria-pressed={language === lang}
                onClick={() => setLanguage(lang)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  language === lang
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : `${theme.surfaceBorder} ${theme.textSecondary}`
                }`}
              >
                {lang ?? t("decks.all")}
              </button>
            ))}
          </div>
        )}
        <p
          className={`flex items-start gap-2 text-sm text-center ${theme.textSecondary}`}
        >
          <FontAwesomeIcon
            icon={faCircleInfo}
            className="mt-1 text-indigo-400"
          />
          {t("decks.freePlan", { count: FREE_IMPORT_LIMIT })}
        </p>
      </div>

      <div className="relative" aria-live="polite">
        {status === "error" && (
          <div className={`text-center text-sm ${theme.textSecondary}`}>
            <p>{t("decks.error")}</p>
            <button
              type="button"
              onClick={() => load()}
              className="mt-3 underline font-semibold"
            >
              {t("decks.retry")}
            </button>
          </div>
        )}
        {status !== "error" && decks.length === 0 && (
          <p className={`text-center text-sm ${theme.textSecondary}`}>
            {t(
              status === "loading"
                ? "decks.loading"
                : isFiltered
                  ? "decks.empty"
                  : "decks.none",
            )}
          </p>
        )}

        {status !== "error" && (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {decks.map((deck) => {
              const count = deck.cards_count ?? 0;
              return (
                <li
                  key={deck.id}
                  className={`rounded-3xl border ${theme.cardBorder} ${theme.cardBg} p-6 flex flex-col`}
                >
                  <div
                    className={`flex items-center justify-between gap-3 text-xs ${theme.textSecondary}`}
                  >
                    <span className="font-semibold">{deck.language}</span>
                    <span className="flex items-center gap-1.5">
                      {deck.is_official && (
                        <FontAwesomeIcon
                          icon={faCircleCheck}
                          className="text-indigo-400"
                        />
                      )}
                      {t(
                        deck.is_official ? "decks.official" : "decks.community",
                      )}
                    </span>
                  </div>

                  <h3
                    dir="auto"
                    className={`mt-4 text-xl font-bold break-words ${theme.textPrimary}`}
                  >
                    {deck.name}
                  </h3>
                  <p
                    dir="auto"
                    className={`mt-2 text-sm leading-relaxed ${theme.textSecondary}`}
                  >
                    {deck.description}
                  </p>

                  <div className="mt-auto pt-6">
                    <p
                      className={`flex items-center gap-2 text-sm font-semibold ${theme.textPrimary}`}
                    >
                      <FontAwesomeIcon
                        icon={faLayerGroup}
                        className="text-indigo-400"
                      />
                      {t("decks.cardCount", { count })}
                    </p>
                    {count > FREE_IMPORT_LIMIT && (
                      <p
                        className={`mt-1 text-xs leading-relaxed ${theme.textSecondary}`}
                      >
                        {t(
                          deck.is_official ? "decks.partial" : "decks.proOnly",
                          {
                            count: FREE_IMPORT_LIMIT,
                          },
                        )}
                      </p>
                    )}
                    <a
                      href={`${APP_URL}/import/deck/${deck.id}`}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${t("decks.import")} – ${deck.name}`}
                      className="mt-4 w-full py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                    >
                      <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                      {t("decks.import")}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {status === "ready" && hasMore && (
          <button
            type="button"
            onClick={() => load(decks.length)}
            className={`mt-10 mx-auto block px-6 py-3 rounded-full text-sm font-semibold border ${theme.surfaceBorder} ${theme.textPrimary}`}
          >
            {t("decks.loadMore")}
          </button>
        )}
      </div>
    </section>
  );
}
