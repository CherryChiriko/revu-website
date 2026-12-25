import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";
import { recallAfter } from "../../lib/forgettingCurve";
import { formatDays, formatPercent } from "../../lib/format";

const HEIGHT = 260;
const PAD = { top: 16, right: 16, bottom: 32, left: 48 };
const SAMPLES = 32;
const TICK_DAYS = [1, 7, 30, 90, 180, 365, 730, 1825, 3650, 7300];
const MIN_TICK_GAP = 76;

// Predicted recall over time: it decays after each review and jumps back to 100% at the next.
// The time axis is a square root scale, so short early gaps stay visible next to long later ones.
export default function RecallChart({ reviews, target }) {
  const { theme } = useTheme();
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const boxRef = useRef(null);
  const [width, setWidth] = useState(640);
  const [hoverDay, setHoverDay] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(boxRef.current);
    return () => observer.disconnect();
  }, []);

  const last = reviews[reviews.length - 1];
  const total = last.day + last.gap;
  const lowest = Math.min(...reviews.map((r) => recallAfter(r.gap, r.stability)));
  const yMin = Math.min(0.85, Math.floor(lowest * 20) / 20);
  const plotW = Math.max(1, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (day) => PAD.left + Math.sqrt(day / total) * plotW;
  const y = (recall) => PAD.top + ((1 - recall) / (1 - yMin)) * plotH;

  const line = reviews
    .flatMap((r) =>
      Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const elapsed = r.gap * (i / SAMPLES) ** 2; // denser where the axis is stretched
        return `${x(r.day + elapsed)},${y(recallAfter(elapsed, r.stability))}`;
      }),
    )
    .join(" ");

  const ticks = TICK_DAYS.filter((d) => d <= total).reduceRight(
    (kept, d) =>
      kept.length === 0 || x(kept[0]) - x(d) >= MIN_TICK_GAP
        ? [d, ...kept]
        : kept,
    [],
  );

  const onPointerMove = (e) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const ratio = Math.min(1, Math.max(0, (px - PAD.left) / plotW));
    setHoverDay(ratio * ratio * total);
  };

  const day = hoverDay === null ? null : Math.min(hoverDay, total);
  const hovered = day === null ? null : reviews.findLast((r) => r.day <= day);
  const hoverRecall = hovered && recallAfter(day - hovered.day, hovered.stability);

  const color = theme.linkUnderlineHex;
  const label = { fontSize: 12, fill: "currentColor" };

  return (
    <div ref={boxRef} className={`relative ${theme.textSecondary}`}>
      <svg
        width="100%"
        height={HEIGHT}
        role="img"
        aria-label={t("algorithm.demo.chartLabel")}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => setHoverDay(null)}
        className="block touch-pan-y"
      >
        {[1, target, yMin].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(v)}
              y2={y(v)}
              stroke="currentColor"
              strokeOpacity={v === target ? 0.7 : 0.2}
              strokeDasharray={v === target ? "4 4" : undefined}
            />
            <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" {...label}>
              {formatPercent(v, lang)}
            </text>
          </g>
        ))}
        {ticks.map((d) => (
          <text
            key={d}
            x={x(d)}
            y={HEIGHT - 10}
            textAnchor={x(d) > width - 50 ? "end" : "middle"}
            {...label}
          >
            {formatDays(d, lang)}
          </text>
        ))}
        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {reviews.map((r) => (
          <circle key={r.day} cx={x(r.day)} cy={y(1)} r={4} fill={color} />
        ))}
        {hovered && (
          <g pointerEvents="none">
            <line
              x1={x(day)}
              x2={x(day)}
              y1={PAD.top}
              y2={HEIGHT - PAD.bottom}
              stroke="currentColor"
              strokeOpacity={0.5}
            />
            <circle cx={x(day)} cy={y(hoverRecall)} r={5} fill={color} />
          </g>
        )}
      </svg>
      {hovered && (
        <div
          className="absolute top-6 pointer-events-none whitespace-nowrap rounded-lg bg-slate-800 px-3 py-2 text-xs text-white shadow-lg"
          style={
            x(day) > width / 2
              ? { right: width - x(day) + 10 }
              : { left: x(day) + 10 }
          }
        >
          <strong>{formatPercent(hoverRecall, lang)}</strong>{" "}
          {t("algorithm.demo.tooltip", { time: formatDays(Math.round(day), lang) })}
        </div>
      )}
    </div>
  );
}
