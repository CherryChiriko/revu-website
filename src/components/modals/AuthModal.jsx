// src/components/ui/AuthModal.jsx
import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { useTheme } from "../../context/ThemeContext";
import { supabase } from "../../lib/supabase";
import { useTranslation } from "react-i18next";
import { LEGAL_PATH } from "../../lib/links";


export default function AuthModal({ isOpen, onClose, initialMode = "signup" }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const redirectTo = window.location.origin;

  // Sync mode whenever initialMode changes (e.g. clicking Log In after Get Started)
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } })
        : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setError(error.message);
    // With email confirmation on, signUp returns no session until the link is clicked.
    if (!data.session) return setNotice(tr("auth.checkInbox"));
    onClose();
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) setError(error.message);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm select-none animate-fadeIn">
      {/* Modal Container */}
      <div
        className={`relative w-full max-w-md rounded-3xl border p-8 shadow-2xl backdrop-blur-xl transition-all ${t.cardBg} ${t.cardBorder} ${t.textPrimary}`}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className={`absolute top-6 end-6 p-2 rounded-full transition-colors ${t.textSecondary} ${t.textHover}`}
          aria-label={tr("auth.close")}
        >
          <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold tracking-tight">
            {tr(mode === "signup" ? "auth.signupTitle" : "auth.loginTitle")}
          </h3>
          <p className={`text-xs mt-1 ${t.textSecondary}`}>
            {tr(mode === "signup" ? "auth.signupSubtitle" : "auth.loginSubtitle")}
          </p>
        </div>

        {/* Social Auth Buttons */}
        <div className="flex items-center justify-center mb-6">
          <button
            type="button"
            onClick={signInWithGoogle}
            className={`space-x-2 py-2.5 px-4 rounded-xl border text-xs font-medium transition-all ${t.surface} ${t.surfaceBorder} ${t.textSecondary} ${t.textHover}`}
          >
            <FontAwesomeIcon icon={faGoogle} className="w-3.5 h-3.5" />
            <span>Google</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center mb-6">
          <div className={`w-full border-t ${t.surfaceBorder}`} />
          <span
            className={`absolute px-3 text-[10px] uppercase font-bold tracking-wider ${t.cardBg} ${t.textMuted}`}
          >
            {tr("auth.orEmail")}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className={`block text-xs font-semibold mb-1.5 ${t.textSecondary}`}
            >
              {tr("auth.email")}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={tr("auth.emailPlaceholder")}
              className={`w-full px-4 py-3 rounded-xl border text-xs transition-colors focus:outline-none ${t.inputBg} ${t.inputBorder} ${t.textPrimary}`}
            />
          </div>

          <div>
            <label
              className={`block text-xs font-semibold mb-1.5 ${t.textSecondary}`}
            >
              {tr("auth.password")}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full px-4 py-3 rounded-xl border text-xs transition-colors focus:outline-none ${t.inputBg} ${t.inputBorder} ${t.textPrimary}`}
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}
          {notice && <p className={`text-xs ${t.textSecondary}`} role="status">{notice}</p>}

          <button
            type="submit"
            disabled={busy}
            className={`w-full py-3.5 rounded-xl text-xs font-semibold transition-all ${t.ctaButton} shadow-lg mt-2`}
          >
            {tr(mode === "signup" ? "auth.submitSignup" : "auth.submitLogin")}
          </button>
        </form>

        {/* Shown when logging in too: Google can create an account from there */}
        <p className={`text-center mt-4 text-xs leading-relaxed ${t.textSecondary}`}>
          {tr("auth.agreement")}{" "}
          <a href={`${LEGAL_PATH}#terms`} className="underline">
            {tr("footer.links.terms")}
          </a>
          {" · "}
          <a href={`${LEGAL_PATH}#privacy`} className="underline">
            {tr("footer.links.privacy")}
          </a>
        </p>

        {/* Toggle Mode Footer */}
        <div className="text-center mt-6 text-xs">
          <span className={t.textSecondary}>
            {tr(mode === "signup" ? "auth.haveAccount" : "auth.noAccount")}{" "}
          </span>
          <button
            type="button"
            onClick={() => setMode(mode === "signup" ? "login" : "signup")}
            className="font-bold text-indigo-400 hover:underline ms-1"
          >
            {tr(mode === "signup" ? "auth.switchToLogin" : "auth.switchToSignup")}
          </button>
        </div>
      </div>
    </div>
  );
}
