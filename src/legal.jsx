// Entry for /legal/ (legal/index.html). The home page's entry is main.jsx.
import React from "react";
import ReactDOM from "react-dom/client";
import LegalPage from "./LegalPage.jsx";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";
import "./i18n";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <LegalPage />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
