// Home-page sections are plain #anchors; from any other page they need the leading "/".
export const homeHref = (href) =>
  href.startsWith("#") && window.location.pathname !== "/" ? `/${href}` : href;

export const APP_URL = import.meta.env.VITE_APP_URL || "https://revu-6c99e.web.app";
export const ALGORITHM_PATH = "/algorithm/";
export const LEGAL_PATH = "/legal/";
