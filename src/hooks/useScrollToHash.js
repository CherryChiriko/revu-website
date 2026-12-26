import { useEffect } from "react";

const USER_INPUT = ["wheel", "touchstart", "mousedown", "keydown"];

// Links from other pages (/#pricing) load before the sections exist, so scroll once they do.
// Content that loads later (the deck list, fonts) pushes the section away, so scroll again
// whenever the page changes height, until the visitor takes over.
export default function useScrollToHash() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;

    // Observing also fires once straight away, which does the first scroll.
    const observer = new ResizeObserver(() =>
      target.scrollIntoView({ behavior: "instant" }),
    );
    const stop = () => {
      observer.disconnect();
      USER_INPUT.forEach((type) => window.removeEventListener(type, stop));
    };
    observer.observe(document.body);
    USER_INPUT.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return stop;
  }, []);
}
