// src/components/layout/Navbar.jsx
import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import useScrolled from "../../hooks/useScrolled";
import RevuLogo from "@assets/Revu_logo.png";
import ThemeToggle from "../ui/ThemeToggle";
import Button from "../ui/Button";
import NavLink from "../ui/NavLink";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import { useTranslation } from "react-i18next";
import { APP_URL, homeHref } from "../../lib/links";


const NAV_LINKS = [
  { href: "#how", key: "nav.how" },
  { href: "#features", key: "nav.features" },
  { href: "#decks", key: "nav.decks" },
  { href: "#pricing", key: "nav.pricing" },
];

export default function Navbar() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const { user, openLogin, openSignup, logout } = useAuth();
  const isScrolled = useScrolled(10);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav
      className={[
        "sticky top-0 z-40 w-full transition-all duration-300 select-none",
        t.navBg,
        t.textPrimary,
        isScrolled
          ? `border-b ${t.navBorder} shadow-lg shadow-black/5 backdrop-blur-xl bg-opacity-80 dark:bg-opacity-80`
          : "border-b border-transparent bg-transparent",
      ].join(" ")}
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 md:px-12 h-[72px]">
        {/* Brand Logo */}
        <a href={homeHref("#")} className="flex items-center gap-3 group">
          <img
            src={RevuLogo}
            alt={tr("nav.logoAlt")}
            className="h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-5 lg:gap-8 whitespace-nowrap">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.href} href={homeHref(link.href)}>
              {tr(link.key)}
            </NavLink>
          ))}
        </div>

        {/* Action Buttons & Theme Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <ThemeToggle />

          {/* Log in Button */}
          <button
            type="button"
            onClick={user ? logout : openLogin}
            title={user?.email}
            className={`hidden sm:inline-flex whitespace-nowrap text-sm font-medium transition-colors px-3 py-2 rounded-lg ${t.textSecondary} ${t.textHover}`}
          >
            {tr(user ? "nav.logout" : "nav.login")}
          </button>

          {/* Get Started CTA */}
          <Button
            href={user ? APP_URL : undefined}
            onClick={user ? undefined : openSignup}
            variant="accent"
            size="md"
          >
            <span className="whitespace-nowrap">
              {tr(user ? "nav.openApp" : "nav.getStarted")}
            </span>
          </Button>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg md:hidden transition-colors ${t.textSecondary} ${t.textHover}`}
            aria-label={tr("nav.toggleMenu")}
            aria-expanded={mobileMenuOpen}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden px-6 pt-3 pb-6 border-b transition-colors backdrop-blur-xl ${t.navBg} ${t.navBorder}`}
        >
          <div className="flex flex-col gap-4 text-base font-medium">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={homeHref(link.href)}
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-colors py-1 ${t.textSecondary} ${t.textHover}`}
              >
                {tr(link.key)}
              </a>
            ))}

            <hr className={t.surfaceBorder} />

            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (user) logout();
                  else openLogin();
                }}
                className={`w-full text-center transition-colors py-2 rounded-lg ${t.textSecondary} ${t.textHover}`}
              >
                {tr(user ? "nav.logout" : "nav.login")}
              </button>
              <LanguageSwitcher className="self-center sm:hidden" />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
