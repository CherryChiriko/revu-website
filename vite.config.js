import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";

// The app repo: next to this one locally, cloned to REVU_APP_DIR on Netlify (netlify.toml).
const APP_DIR = path.resolve(__dirname, process.env.REVU_APP_DIR || "../revu-app");

// revu-app's src/i18n.js would re-init the shared i18next instance and replace the website's
// strings, so any app file importing it gets src/lib/appI18nShim.js instead.
const APP_I18N = path.join(APP_DIR, "src/i18n");
const appI18nShim = () => ({
  name: "app-i18n-shim",
  enforce: "pre",
  resolveId(source, importer) {
    if (!importer || !source.startsWith(".")) return null;
    const target = path.resolve(path.dirname(importer), source).replace(/\.js$/, "");
    return target === APP_I18N ? path.resolve(__dirname, "src/lib/appI18nShim.js") : null;
  },
});

// One load screen for every page: src/loader.html goes inside each page's #root.
const loadScreen = () => ({
  name: "load-screen",
  transformIndexHtml: (html) =>
    html.replace(
      '<div id="root"></div>',
      () => `<div id="root">${fs.readFileSync(path.resolve(__dirname, "src/loader.html"), "utf8")}</div>`,
    ),
});

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        algorithm: path.resolve(__dirname, "algorithm/index.html"),
        legal: path.resolve(__dirname, "legal/index.html"),
      },
    },
  },
  plugins: [react(), appI18nShim(), loadScreen()],
  resolve: {
    // app files use the website's copies, so the app needs no npm install (Netlify)
    dedupe: ["ts-fsrs", "react", "react-dom", "react-i18next", "i18next"],
    alias: [
      // revu-app's client reads process.env (CRA); swap in our import.meta.env one, which also avoids two clients
      { find: /^.*\/supabaseClient(\.js)?$/, replacement: path.resolve(__dirname, "src/lib/supabase.js") },
      // app components expect a Redux store; the website has none, so demos read fixed demo state
      { find: /^react-redux$/, replacement: path.resolve(__dirname, "src/lib/reduxDemoShim.js") },
      { find: "@app", replacement: path.join(APP_DIR, "src") },
      { find: "@assets", replacement: path.join(APP_DIR, "src/assets") },
    ],
  },
});
