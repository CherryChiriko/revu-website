import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTwitter,
  faGithub,
  faDiscord,
} from "@fortawesome/free-brands-svg-icons";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "react-i18next";
import { ALGORITHM_PATH, homeHref } from "../../lib/links";


export default function Footer() {
  const t = useTheme();
  const { t: tr } = useTranslation();

  return (
    <footer
      className={`relative border-t ${t.footerBorder} ${t.footerBg} ${t.textSecondary} text-sm select-none overflow-hidden transition-colors duration-300`}
    >
      {/* Top Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[150px] bg-indigo-600/5 blur-[120px] pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto px-6 pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <span
                className={`text-2xl font-black tracking-wider ${t.textPrimary}`}
              >
                Revu
              </span>
            </div>
            <p
              className={`${t.textSecondary} text-xs sm:text-sm leading-relaxed max-w-sm`}
            >
              {tr("footer.tagline")}
            </p>
          </div>

          {/* Column 1: Product */}
          <div>
            <h4
              className={`text-xs font-bold uppercase tracking-wider ${t.textPrimary} mb-3`}
            >
              {tr("footer.product")}
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              {[
                { key: "features", href: "#features" },
                { key: "demo", href: "#screens" },
                { key: "pricing", href: "#pricing" },
                { key: "kanji", href: "#features" },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={homeHref(item.href)}
                    className={`${t.textHover} transition-colors`}
                  >
                    {tr(`footer.links.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Resources */}
          <div>
            <h4
              className={`text-xs font-bold uppercase tracking-wider ${t.textPrimary} mb-3`}
            >
              {tr("footer.resources")}
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              {[
                { key: "how", href: "#how" },
                { key: "science", href: ALGORITHM_PATH },
                { key: "anki", href: "#features" },
                { key: "faq", href: "#faq" },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={homeHref(item.href)}
                    className={`${t.textHover} transition-colors`}
                  >
                    {tr(`footer.links.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Legal & Support */}
          <div>
            <h4
              className={`text-xs font-bold uppercase tracking-wider ${t.textPrimary} mb-3`}
            >
              {tr("footer.legal")}
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              {[
                { key: "terms", href: "#terms" },
                { key: "privacy", href: "#privacy" },
                { key: "cookies", href: "#cookies" },
                { key: "support", href: "#support" },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={homeHref(item.href)}
                    className={`${t.textHover} transition-colors`}
                  >
                    {tr(`footer.links.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Socials */}
        <div
          className={`pt-4 border-t ${t.footerBorder} flex flex-col sm:flex-row items-center justify-between gap-3 text-xs`}
        >
          <p>{tr("footer.copyright", { year: new Date().getFullYear() })}</p>

          <div className="flex items-center space-x-3">
            {[
              {
                icon: faGithub,
                label: "GitHub",
                href: "https://github.com/CherryChiriko/Revu",
              },
              {
                icon: faDiscord,
                label: "Discord",
                href: "https://discord.com",
              },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className={`p-1.5 rounded-full border ${t.iconContainer} transition-colors`}
                aria-label={social.label}
              >
                <FontAwesomeIcon icon={social.icon} className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
