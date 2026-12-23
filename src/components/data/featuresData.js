// src/data/featuresData.js
import {
  faBrain,
  faChartLine,
  faPenFancy,
  faFire,
  faLayerGroup,
  faUser,
} from "@fortawesome/free-solid-svg-icons";

// Display text lives in src/locales/*.json under features.items.<id>.
export const featuresData = [
  {
    id: "active-recall",
    icon: faBrain,
    gradient: "from-indigo-500/10 via-purple-500/5 to-transparent",
    accentColor: "text-indigo-400",
    borderColor: "group-hover:border-indigo-500/40",
  },
  {
    id: "spaced-repetition",
    icon: faChartLine,
    gradient: "from-purple-500/10 via-pink-500/5 to-transparent",
    accentColor: "text-purple-400",
    borderColor: "group-hover:border-purple-500/40",
  },
  {
    id: "streak",
    icon: faFire,
    gradient: "from-amber-500/10 via-orange-500/5 to-transparent",
    accentColor: "text-orange-400",
    borderColor: "group-hover:border-orange-500/40",
  },
  {
    id: "writing-mode",
    icon: faPenFancy,
    gradient: "from-pink-500/10 via-rose-500/5 to-transparent",
    accentColor: "text-pink-400",
    borderColor: "group-hover:border-pink-500/40",
  },
  {
    id: "import-deck",
    icon: faLayerGroup,
    gradient: "from-cyan-500/10 via-teal-500/5 to-transparent",
    accentColor: "text-cyan-400",
    borderColor: "group-hover:border-cyan-500/40",
  },
  {
    id: "user-settings",
    icon: faUser,
    gradient: "from-emerald-500/10 via-teal-500/5 to-transparent",
    accentColor: "text-emerald-400",
    borderColor: "group-hover:border-emerald-500/40",
  },
];
