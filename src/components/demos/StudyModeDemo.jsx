// Self-playing demos of the app's study modes (flip, type, quiz, write, character).
// Each plays once with no user input, then calls onDone so "How it works" can move on.
import React, { useEffect, useRef, useState } from "react";
import HanziWriter from "hanzi-writer";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Runs `steps` (ms each) one after another; returns the current step index.
function useTimeline(steps, onDone) {
  const [step, setStep] = useState(reducedMotion() ? steps.length : 0);
  useEffect(() => {
    if (step >= steps.length) {
      const id = setTimeout(() => onDone?.(), reducedMotion() ? 6000 : 1800);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setStep((s) => s + 1), steps[step]);
    return () => clearTimeout(id);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  return step;
}

// Types `text` one character at a time once `active` is true.
function useTyping(text, active, speed = 140) {
  const [n, setN] = useState(reducedMotion() ? text.length : 0);
  useEffect(() => {
    if (!active || n >= text.length) return;
    const id = setTimeout(() => setN((x) => x + 1), speed);
    return () => clearTimeout(id);
  }, [active, n, text, speed]);
  return text.slice(0, n);
}

function Card({ children }) {
  const { isDark } = useTheme();
  return (
    <div
      className={`w-64 sm:w-72 h-80 rounded-3xl border shadow-2xl flex flex-col items-center justify-center gap-4 p-6 text-center ${
        isDark ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200 text-slate-900"
      }`}
    >
      {children}
    </div>
  );
}

const Front = ({ word, reading }) => (
  <div>
    <div className="text-5xl font-bold leading-tight">{word}</div>
    {reading && <div className="mt-1 text-sm opacity-60">{reading}</div>}
  </div>
);

const Answer = ({ children, show }) => (
  <div
    className={`text-lg font-semibold text-indigo-400 transition-all duration-500 ${
      show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
    }`}
  >
    {children}
  </div>
);

function FlipDemo({ onDone }) {
  const { t } = useTranslation();
  const step = useTimeline([1400, 900], onDone); // show front → flip
  const flipped = step >= 1;
  return (
    <div className="[perspective:1000px]">
      <div
        className={`relative transition-transform duration-700 [transform-style:preserve-3d] ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        <div className="[backface-visibility:hidden]">
          <Card>
            <Front word="爱" />
          </Card>
        </div>
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Card>
            <Front word="爱" reading="ài" />
            <Answer show>{t("how.demo.flip.answer")}</Answer>
          </Card>
        </div>
      </div>
    </div>
  );
}

function TypeDemo({ onDone }) {
  const { t } = useTranslation();
  const answer = t("how.demo.type.answer");
  const step = useTimeline([800, answer.length * 140 + 400, 600], onDone);
  const typed = useTyping(answer, step >= 1);
  return (
    <Card>
      <Front word="八" reading="bā" />
      <div className="w-full rounded-xl border border-indigo-500/40 px-3 py-2 text-start font-mono min-h-[2.5rem]">
        {typed}
        {step < 2 && <span className="animate-pulse">|</span>}
      </div>
      <Answer show={step >= 2}>✓ {t("how.demo.correct")}</Answer>
    </Card>
  );
}

function QuizDemo({ onDone }) {
  const { t } = useTranslation();
  const options = t("how.demo.quiz.options", { returnObjects: true });
  const correct = 1;
  const step = useTimeline([1200, 700, 600], onDone); // think → hover → pick
  return (
    <Card>
      <Front word="水" reading="shuǐ" />
      <div className="grid grid-cols-2 gap-2 w-full">
        {options.map((o, i) => (
          <div
            key={o}
            className={`rounded-xl border px-2 py-2 text-sm transition-all duration-300 ${
              step >= 2 && i === correct
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                : step >= 1 && i === correct
                  ? "border-indigo-400 scale-105"
                  : "border-slate-500/30"
            }`}
          >
            {o}
          </div>
        ))}
      </div>
    </Card>
  );
}

function WriteDemo({ onDone }) {
  const { t } = useTranslation();
  const answer = t("how.demo.write.answer");
  const step = useTimeline([800, 2200, 800], onDone); // pause → handwrite → compare
  return (
    <Card>
      <Front word="猫" reading="māo" />
      <svg viewBox="0 0 200 70" className="w-full h-16 rounded-xl border border-dashed border-slate-500/40">
        <text
          x="100"
          y="48"
          textAnchor="middle"
          fontFamily="'Segoe Script','Bradley Hand','Comic Sans MS',cursive"
          fontSize="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="600"
          strokeDashoffset={step >= 1 ? 0 : 600}
          style={{ transition: "stroke-dashoffset 2.2s ease-in-out" }}
        >
          {answer}
        </text>
      </svg>
      <Answer show={step >= 2}>
        {answer} ✓
      </Answer>
    </Card>
  );
}

function CharacterDemo({ onDone }) {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    const writer = HanziWriter.create(ref.current, "好", {
      width: 150,
      height: 150,
      padding: 5,
      showOutline: true,
      strokeColor: isDark ? "#ffffff" : "#0f172a",
      outlineColor: isDark ? "#334155" : "#e2e8f0",
      strokeAnimationSpeed: 1.2,
      delayBetweenStrokes: 150,
    });
    let timer;
    const finish = () => {
      setDrawn(true);
      timer = setTimeout(() => onDone?.(), 1800);
    };
    if (reducedMotion()) {
      writer.showCharacter();
      finish();
    } else {
      writer.animateCharacter({ onComplete: finish });
    }
    return () => {
      clearTimeout(timer);
      writer.cancelQuiz?.();
    };
  }, [isDark]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Card>
      <div ref={ref} className="w-[150px] h-[150px]" aria-label="好" role="img" />
      <Answer show={drawn}>hǎo · {t("how.demo.character.answer")}</Answer>
    </Card>
  );
}

export const DEMOS = {
  flip: FlipDemo,
  type: TypeDemo,
  quiz: QuizDemo,
  write: WriteDemo,
  character: CharacterDemo,
};
