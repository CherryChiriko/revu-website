// Home-page sections are plain #anchors; from any other page they need the leading "/".
export const homeHref = (href) =>
  href.startsWith("#") && window.location.pathname !== "/" ? `/${href}` : href;

export const ALGORITHM_PATH = "/algorithm/";
export const LEGAL_PATH = "/legal/";
