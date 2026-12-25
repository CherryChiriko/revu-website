import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// revu-app's src/i18n.js would re-init the shared i18next instance and replace the website's
// strings, so any app file importing it gets src/lib/appI18nShim.js instead.
const APP_I18N = path.resolve(__dirname, "../revu-app/src/i18n");
const appI18nShim = () => ({
  name: "app-i18n-shim",
  enforce: "pre",
  resolveId(source, importer) {
    if (!importer || !source.startsWith(".")) return null;
    const target = path.resolve(path.dirname(importer), source).replace(/\.js$/, "");
    return target === APP_I18N ? path.resolve(__dirname, "src/lib/appI18nShim.js") : null;
  },
});

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        algorithm: path.resolve(__dirname, "algorithm/index.html"),
      },
    },
  },
  plugins: [react(), appI18nShim()],
  resolve: {
    alias: [
      // revu-app's client reads process.env (CRA); swap in our import.meta.env one, which also avoids two clients
      { find: /^.*\/supabaseClient(\.js)?$/, replacement: path.resolve(__dirname, "src/lib/supabase.js") },
      // app components expect a Redux store; the website has none, so demos read fixed demo state
      { find: /^react-redux$/, replacement: path.resolve(__dirname, "src/lib/reduxDemoShim.js") },
      { find: "@app", replacement: path.resolve(__dirname, "../revu-app/src") },
      { find: "@assets", replacement: path.resolve(__dirname, "../revu-app/src/assets") },
    ],
  },
});
