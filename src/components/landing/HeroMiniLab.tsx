"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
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
  clueLabel: string;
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
    clueLabel: "ไม่มีกริยาช่วย + yesterday",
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
    clueLabel: "มีกริยาช่วย has + already",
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
    clueLabel: "มี was นำหน้า (ถูกกระทำ)",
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

  const parts = item.sentence.split(new RegExp(`(\\b${item.targetVerb}\\b)`, "i"));

  return (
    <div className="surface-card relative overflow-hidden border-indigo-200/80 p-5 shadow-xl shadow-indigo-950/10 sm:p-6 dark:border-indigo-500/30 dark:bg-slate-900/95 dark:shadow-black/40">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
          <Sparkles size={12} />
          ลองเล่นทันที · ข้อ {step + 1}/{MINI_CHALLENGES.length}
        </span>

        <div className="flex items-center gap-1.5">
          {MINI_CHALLENGES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              aria-label={`ไปยังมินิโจทย์ข้อ ${idx + 1}`}
              onClick={() => {
                setStep(idx);
                setSelected(null);
              }}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all",
                idx === step
                  ? "w-6 bg-indigo-600 dark:bg-indigo-400"
                  : "w-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600",
              )}
            />
          ))}
        </div>
      </div>

      {/* Sentence Prompt */}
      <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 text-center dark:border-slate-800 dark:bg-slate-800/70">
        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
          คำที่ไฮไลต์ในประโยคนี้คือ V2 หรือ V3?
        </div>

        <div className="mt-2.5 font-display text-xl leading-snug font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {parts.map((part, i) =>
            part.toLowerCase() === item.targetVerb.toLowerCase() ? (
              <span
                key={i}
                className="mx-0.5 rounded-lg bg-amber-200/90 px-2 py-0.5 text-amber-950 shadow-sm dark:bg-amber-500/35 dark:text-amber-100"
              >
                {part}
              </span>
            ) : (
              <span key={i}>{part}</span>
            ),
          )}
        </div>

        <div className="mt-3 flex justify-center">
          <SpeakButton
            id={`hero-${item.id}`}
            text={item.sentence}
            size="sm"
            label="ฟังเสียงอ่าน"
          />
        </div>
      </div>

      {/* Answer Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {(
          [
            {
              value: "V2" as const,
              title: "V2",
              sub: "อดีตจบแล้ว",
              badge: "chip-v2",
            },
            {
              value: "V3" as const,
              title: "V3",
              sub: "Perfect / Passive",
              badge: "chip-v3",
            },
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
                "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-3 py-3 text-center transition-all",
                !answered &&
                  "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50/40 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/15",
                isRight &&
                  "border-emerald-500 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-500/20",
                isWrong &&
                  "border-rose-500 bg-rose-50 dark:border-rose-400 dark:bg-rose-500/20",
                answered &&
                  !isRight &&
                  !isWrong &&
                  "border-slate-200 bg-slate-50 opacity-50 dark:border-slate-800 dark:bg-slate-900",
              )}
            >
              <span
                className={cn(
                  "rounded-lg px-2.5 py-0.5 text-sm font-extrabold",
                  opt.badge,
                )}
              >
                {opt.title}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {opt.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live Color Breakdown Feedback */}
      {answered ? (
        <div
          className={cn(
            "animate-pop-in mt-4 rounded-2xl border p-3.5",
            isCorrect
              ? "border-emerald-200 bg-emerald-50/85 dark:border-emerald-500/30 dark:bg-emerald-500/10"
              : "border-amber-200 bg-amber-50/85 dark:border-amber-500/30 dark:bg-amber-500/10",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
              {isCorrect ? (
                <CheckCircle2
                  size={16}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <XCircle
                  size={16}
                  className="text-amber-600 dark:text-amber-400"
                />
              )}
              <span>
                {isCorrect ? "ถูกต้อง!" : `เฉลยคือ ${item.correct}`} ·{" "}
                {item.tenseName}
              </span>
            </div>
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:bg-slate-900/80 dark:text-indigo-300">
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

          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            {item.explanation}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2">
            {!isLast ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white transition hover:bg-indigo-700"
              >
                ลองข้อถัดไป
                <ArrowRight size={14} />
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/detective"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                >
                  ไปฝึกชุดเต็ม (ได้ {score}/{MINI_CHALLENGES.length})
                  <ArrowRight size={14} />
                </Link>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw size={12} />
                  เล่นอีกรอบ
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
          <span>
            ลองแตะ <strong className="text-slate-700 dark:text-slate-200">V2</strong> หรือ{" "}
            <strong className="text-slate-700 dark:text-slate-200">V3</strong> ด้านบนเพื่อดูบล็อกสีเฉลย
          </span>
          <span className="shrink-0 font-bold text-indigo-600 dark:text-indigo-400">
            Interactive
          </span>
        </div>
      )}
    </div>
  );
}
