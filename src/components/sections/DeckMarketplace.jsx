import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

export default function DeckMarketplace() {
  const { theme } = useTheme();
  const { user, openSignup } = useAuth();
  const [decks, setDecks] = useState([]);
  const [status, setStatus] = useState({}); // deckId -> message

  useEffect(() => {
    supabase
      .from("decks")
      .select("id, name, description, language, cards_count")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(30) // shortcut: no pagination/search, add when the catalog grows
      .then(({ data }) => setDecks(data ?? []));
  }, []);

  const importDeck = async (id) => {
    if (!user) return openSignup();
    setStatus((s) => ({ ...s, [id]: "Importing…" }));
    const { error } = await supabase.rpc("import_deck", { p_deck_id: id });
    setStatus((s) => ({ ...s, [id]: error ? error.message : "Added to your decks ✓" }));
  };

  return (
    <section
      id="decks"
      className="relative py-28 px-6 max-w-7xl mx-auto overflow-hidden select-none"
    >
      {/* Background Accent Glow */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[300px] bg-purple-600/10 blur-[140px] pointer-events-none rounded-full" />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2
          className={`text-4xl sm:text-6xl font-extrabold ${theme.textPrimary} tracking-tight leading-[1.1]`}
        >
          Ready-to-study{" "}
          <span className={theme.textHighlight}>PRESET DECKS.</span>
        </h2>

        <p className={`mt-6 text-lg ${theme.textSecondary} leading-relaxed`}>
          Skip manual card creation. Download pre-built decks with audio, stroke
          diagrams, and tags in one click.
        </p>
      </div>

      {/* Deck Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {decks.map((deck) => (
          <div
            key={deck.id}
            className={`relative rounded-3xl border ${theme.surfaceBorder} ${theme.surface} p-8 backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between overflow-hidden group`}
          >
            <div>
              {/* Card Top Meta */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                  {deck.language}
                </span>
              </div>

              {/* Title & Description */}
              <h3
                className={`text-xl font-bold ${theme.textPrimary} mb-2 group-hover:text-indigo-400 transition-colors`}
              >
                {deck.name}
              </h3>
              <p
                className={`text-xs ${theme.textSecondary} leading-relaxed mb-6`}
              >
                {deck.description}
              </p>
            </div>

            {/* Bottom Details & Download Button */}
            <div>
              <div
                className={`flex items-center justify-between text-xs ${theme.textMuted} border-t ${theme.surfaceBorder} pt-4 mb-6`}
              >
                <div className="flex items-center space-x-1">
                  <FontAwesomeIcon
                    icon={faLayerGroup}
                    className="w-3.5 h-3.5 text-indigo-400"
                  />
                  <span>{deck.cards_count} cards</span>
                </div>
              </div>

              <button
                onClick={() => importDeck(deck.id)}
                disabled={status[deck.id] === "Importing…"}
                className={`w-full py-3 rounded-full text-xs font-semibold flex items-center justify-center space-x-2 transition-all duration-300 ${theme.primaryButton} shadow-md`}
              >
                <FontAwesomeIcon icon={faDownload} className="w-3 h-3" />
                <span>Import Deck</span>
              </button>
              {status[deck.id] && (
                <p className={`mt-2 text-center text-xs ${theme.textMuted}`} role="status">
                  {status[deck.id]}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
