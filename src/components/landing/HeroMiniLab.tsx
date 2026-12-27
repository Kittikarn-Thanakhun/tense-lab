"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { WordChip } from "@/components/WordChip";
import { SpeakButton } from "@/components/SpeakButton";
import { useAudio } from "@/components/AudioProvider";
import { WordRole } from "@/types/grammar";
import { cn } from "@/lib/utils";

interface MiniChallenge {
  id: string;
  sentence: string;
  targetVerb: string;
  correct: "V2" | "V3";
  tenseName: string;
  formulaTag: string;
  explanation: string;
  chips: { text: string; role: WordRole; title: string }[];
}

const MINI_CHALLENGES: MiniChallenge[] = [
  {
    id: "mini-1",
    sentence: "She cooked dinner yesterday.",
    targetVerb: "cooked",
    correct: "V2",
    tenseName: "Past Simple",
    formulaTag: "S + V2",
    explanation:
      "cooked อยู่หลังประธานโดยตรง ไม่มีกริยาช่วยนำหน้า และมี yesterday ชี้อดีตที่จบแล้ว จึงเป็น V2",
    chips: [
      { text: "She", role: "subject", title: "ประธาน" },
      { text: "cooked", role: "v2", title: "กริยาช่อง 2 (V2)" },
      { text: "dinner", role: "object", title: "กรรม" },
      { text: "yesterday", role: "time", title: "คำบอกเวลา" },
    ],
  },
  {
    id: "mini-2",
    sentence: "He has cooked dinner already.",
    targetVerb: "cooked",
    correct: "V3",
    tenseName: "Present Perfect",
    formulaTag: "has + V3",
    explanation:
      "เห็น have / has นำหน้าเมื่อไหร่ กริยาที่ตามมาต้องเป็น V3 เสมอ แม้สะกดเหมือน V2 ก็ตาม",
    chips: [
      { text: "He", role: "subject", title: "ประธาน" },
      { text: "has", role: "aux", title: "กริยาช่วย" },
      { text: "cooked", role: "v3", title: "กริยาช่อง 3 (V3)" },
      { text: "dinner", role: "object", title: "กรรม" },
      { text: "already", role: "time", title: "คำบอกเวลา" },
    ],
  },
  {
    id: "mini-3",
    sentence: "The cake was made yesterday.",
    targetVerb: "made",
    correct: "V3",
    tenseName: "Past Simple Passive",
    formulaTag: "was + V3",
    explanation:
      "เค้กเป็นผู้ถูกทำ (Passive Voice) มี was นำหน้า made จึงทำหน้าที่เป็น V3 ไม่ใช่ V2",
    chips: [
      { text: "The cake", role: "subject", title: "ประธาน (ผู้ถูกกระทำ)" },
      { text: "was", role: "aux", title: "กริยาช่วย V.to be" },
      { text: "made", role: "v3", title: "กริยาช่อง 3 (V3)" },
      { text: "yesterday", role: "time", title: "คำบอกเวลา" },
    ],
  },
];

export function HeroMiniLab() {
  const { playSound } = useAudio();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<"V2" | "V3" | null>(null);
  const [score, setScore] = useState(0);

  const item = MINI_CHALLENGES[step];
  const answered = selected !== null;
  const isCorrect = selected === item.correct;
  const isLast = step === MINI_CHALLENGES.length - 1;

  const handlePick = (choice: "V2" | "V3") => {
    if (answered) return;
    setSelected(choice);
    const ok = choice === item.correct;
    if (ok) setScore((s) => s + 1);
    playSound(ok ? "correct" : "wrong");
  };

  const handleNext = () => {
    if (isLast) {
      setStep(0);
      setSelected(null);
      setScore(0);
      return;
    }
    setStep((s) => s + 1);
    setSelected(null);
  };

  const parts = item.sentence.split(
    new RegExp(`(\\b${item.targetVerb}\\b)`, "i"),
  );

  return (
    <div className="surface-card p-5 sm:p-6">
      {/* Top Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
          ลองทายทันที · {step + 1}/{MINI_CHALLENGES.length}
        </span>
        <SpeakButton
          id={`hero-${item.id}`}
          text={item.sentence}
          showSlow={false}
          size="sm"
          label="ฟัง"
        />
      </div>

      {/* Sentence Prompt */}
      <div className="surface-subtle mt-3 rounded-xl px-4 py-6 text-center">
        <div className="font-display text-xl leading-snug font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {parts.map((part, i) =>
            part.toLowerCase() === item.targetVerb.toLowerCase() ? (
              <span
                key={i}
                className="mx-0.5 rounded-lg bg-amber-200/80 px-2 py-0.5 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100"
              >
                {part}
              </span>
            ) : (
              <span key={i}>{part}</span>
            ),
          )}
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          คำที่ไฮไลต์คือ V2 หรือ V3?
        </p>
      </div>

      {/* Answer Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {(
          [
            { value: "V2" as const, title: "V2", sub: "อดีตจบแล้ว" },
            { value: "V3" as const, title: "V3", sub: "Perfect / Passive" },
          ] as const
        ).map((opt) => {
          const isPicked = selected === opt.value;
          const isRight = answered && opt.value === item.correct;
          const isWrong = answered && isPicked && opt.value !== item.correct;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={answered}
              onClick={() => handlePick(opt.value)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-3 text-center transition",
                !answered &&
                  "border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/10",
                isRight &&
                  "border-emerald-500 bg-emerald-50/80 dark:border-emerald-400 dark:bg-emerald-500/15",
                isWrong &&
                  "border-rose-500 bg-rose-50/80 dark:border-rose-400 dark:bg-rose-500/15",
                answered &&
                  !isRight &&
                  !isWrong &&
                  "border-slate-200/60 opacity-45 dark:border-slate-800",
              )}
            >
              <span className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                {opt.title}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {opt.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {answered && (
        <div
          className={cn(
            "animate-pop-in mt-4 rounded-xl p-3.5",
            isCorrect
              ? "bg-emerald-50/80 dark:bg-emerald-500/10"
              : "bg-amber-50/80 dark:bg-amber-500/10",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
              {isCorrect ? (
                <CheckCircle2
                  size={15}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <XCircle
                  size={15}
                  className="text-amber-600 dark:text-amber-400"
                />
              )}
              <span>
                {isCorrect ? "ถูกต้อง" : `เฉลย: ${item.correct}`} ·{" "}
                {item.tenseName}
              </span>
            </div>
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
              {item.formulaTag}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {item.chips.map((chip, idx) => (
              <WordChip
                key={`${item.id}-${idx}`}
                text={chip.text}
                role={chip.role}
                title={chip.title}
                size="sm"
              />
            ))}
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {item.explanation}
          </p>

          <div className="mt-3 flex items-center gap-3">
            {!isLast ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-bold text-white transition hover:bg-indigo-700"
              >
                ข้อถัดไป
                <ArrowRight size={13} />
              </button>
            ) : (
              <>
                <Link
                  href="/detective"
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-bold text-white transition hover:bg-indigo-700"
                >
                  ไปฝึกชุดเต็ม ({score}/{MINI_CHALLENGES.length})
                  <ArrowRight size={13} />
                </Link>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  <RotateCcw size={12} />
                  เล่นใหม่
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
