// src/context/ThemeContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { themes } from "../config/themes";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("revu.theme") !== "light",
  );

  // Remembered so the choice carries over between pages.
  useEffect(() => {
    localStorage.setItem("revu.theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);
  const currentTheme = isDark ? themes.dark : themes.light;

  return (
    <ThemeContext.Provider
      value={{
        ...currentTheme, // Spreads current theme tokens directly (e.g. t.toggleTrack)
        theme: currentTheme, // Retains t.theme reference for canvas/backgrounds
        isDark,
        setIsDark,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
