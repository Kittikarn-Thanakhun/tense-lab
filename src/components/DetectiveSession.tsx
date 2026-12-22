"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Filter,
  Lightbulb,
  RotateCcw,
  Shuffle,
  XCircle,
} from "lucide-react";
import { detectiveQuestions } from "@/data/detectiveQuestions";
import { getTense, safeGetTense, tenses } from "@/data/tenses";
import { DetectiveQuestion, VerbForm } from "@/types/grammar";
import { useProgress } from "@/hooks/useProgress";
import { cn, shuffle, tokenizeSentence } from "@/lib/utils";
import { FormulaBadge } from "./FormulaBadge";
import { SessionResultItem, SessionSummary } from "./SessionSummary";

const VERB_FORMS: VerbForm[] = ["V1", "V2", "V3", "V-ing"];
const ROUND_SIZES = [8, 12, 0] as const; // 0 = ทั้งหมด

interface DetectiveSessionProps {
  tenseFilter?: string;
  initialMode?: "all" | "mistakes";
}

export function DetectiveSession({
  tenseFilter,
  initialMode = "all",
}: DetectiveSessionProps) {
  const { recordAttempt, wrongQuestionIds } = useProgress();
  const validInitialTense =
    tenseFilter && safeGetTense(tenseFilter) ? tenseFilter : "all";

  const [selectedTense, setSelectedTense] = useState<string>(validInitialTense);
  const [practiceMode, setPracticeMode] = useState<"all" | "mistakes">(
    initialMode,
  );
  const [roundSize, setRoundSize] = useState<number>(0);
  const [sessionNonce, setSessionNonce] = useState(0);
  const [overrideIds, setOverrideIds] = useState<string[] | null>(null);

  const [index, setIndex] = useState(0);
  const [tenseAnswer, setTenseAnswer] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<SessionResultItem[]>([]);
  const [finished, setFinished] = useState(false);

  const basePool = useMemo(() => {
    let items: DetectiveQuestion[] = detectiveQuestions;
    if (overrideIds && overrideIds.length > 0) {
      const idSet = new Set(overrideIds);
      items = items.filter((q) => idSet.has(q.id));
    } else {
      if (practiceMode === "mistakes") {
        const mistakeSet = new Set(wrongQuestionIds.detective);
        items = items.filter((q) => mistakeSet.has(q.id));
      }
      if (selectedTense !== "all") {
        items = items.filter((q) => q.tenseId === selectedTense);
      }
    }
    return items;
  }, [overrideIds, practiceMode, selectedTense, wrongQuestionIds.detective]);

  const pool = useMemo(() => {
    const ordered = sessionNonce > 0 ? shuffle(basePool) : basePool;
    return roundSize > 0 && !overrideIds ? ordered.slice(0, roundSize) : ordered;
  }, [basePool, roundSize, sessionNonce, overrideIds]);

  const resetRoundState = useCallback(() => {
    setIndex(0);
    setTenseAnswer("");
    setFormAnswer("");
    setHint(false);
    setAnswered(false);
    setResults([]);
    setFinished(false);
  }, []);

  const handleFilterTense = (value: string) => {
    setSelectedTense(value);
    setOverrideIds(null);
    resetRoundState();
  };

  const handleModeChange = (mode: "all" | "mistakes") => {
    setPracticeMode(mode);
    setOverrideIds(null);
    resetRoundState();
  };

  const handleSizeChange = (size: number) => {
    setRoundSize(size);
    setOverrideIds(null);
    resetRoundState();
  };

  const handleShuffle = () => {
    setOverrideIds(null);
    setSessionNonce((n) => n + 1);
    resetRoundState();
  };

  const question = pool[index];
  const tense = question ? getTense(question.tenseId) : null;

  const isCorrect =
    Boolean(question) &&
    tenseAnswer === question.tenseId &&
    formAnswer === question.correctVerbForm;

  const tokens = useMemo(() => {
    if (!question) return [];
    return tokenizeSentence(
      question.sentence,
      question.targetVerb,
      question.clueWords,
    );
  }, [question]);

  const check = useCallback(() => {
    if (!question || !tenseAnswer || !formAnswer || answered) return;
    const ok =
      tenseAnswer === question.tenseId &&
      formAnswer === question.correctVerbForm;
    setAnswered(true);
    setResults((prev) => [
      ...prev,
      {
        id: question.id,
        label: question.sentence,
        correctText: `${getTense(question.tenseId).name} · ${question.targetVerb} (${question.correctVerbForm})`,
        isCorrect: ok,
        usedHint: hint,
      },
    ]);
    recordAttempt({
      mode: "detective",
      questionId: question.id,
      tenseId: question.tenseId,
      isCorrect: ok,
      usedHint: hint,
    });
  }, [question, tenseAnswer, formAnswer, answered, hint, recordAttempt]);

  const next = useCallback(() => {
    if (index + 1 >= pool.length) {
      setFinished(true);
      return;
    }
    setIndex((v) => v + 1);
    setTenseAnswer("");
    setFormAnswer("");
    setHint(false);
    setAnswered(false);
  }, [index, pool.length]);

  // Keyboard shortcuts: 1-4 for tense options, H for hint, Enter for check/next
  useEffect(() => {
    if (!question || finished) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.key === "h" || event.key === "H") {
        event.preventDefault();
        setHint(true);
      } else if (event.key === "Enter") {
        if (answered) {
          event.preventDefault();
          next();
        } else if (tenseAnswer && formAnswer) {
          event.preventDefault();
          check();
        }
      } else if (!answered && ["1", "2", "3", "4"].includes(event.key)) {
        const option = question.tenseOptions[Number(event.key) - 1];
        if (option) setTenseAnswer(option);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [question, finished, answered, tenseAnswer, formAnswer, check, next]);

  const progressPct =
    pool.length > 0
      ? Math.round(((index + (answered ? 1 : 0)) / pool.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Filter Toolbar */}
      <div className="surface-card flex flex-wrap items-center gap-2.5 p-3.5 sm:p-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
          <Filter size={14} /> ตัวกรอง
        </span>

        <select
          aria-label="เลือก Tense ที่ต้องการฝึก"
          value={selectedTense}
          onChange={(e) => handleFilterTense(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 py-0 text-xs leading-normal font-bold text-slate-700 focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="all">ทุก Tense ({detectiveQuestions.length} ข้อ)</option>
          {tenses.map((t) => {
            const count = detectiveQuestions.filter(
              (q) => q.tenseId === t.id,
            ).length;
            return (
              <option key={t.id} value={t.id}>
                {t.name} ({count})
              </option>
            );
          })}
        </select>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => handleModeChange("all")}
            className={cn(
              "h-8 cursor-pointer rounded-lg px-2.5 text-xs font-bold transition",
              practiceMode === "all"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-200"
                : "text-slate-600 dark:text-slate-300",
            )}
          >
            ทั้งหมด
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("mistakes")}
            className={cn(
              "h-8 cursor-pointer rounded-lg px-2.5 text-xs font-bold transition",
              practiceMode === "mistakes"
                ? "bg-white text-amber-700 shadow-sm dark:bg-slate-700 dark:text-amber-200"
                : "text-slate-600 dark:text-slate-300",
            )}
          >
            ข้อที่ผิด ({wrongQuestionIds.detective.length})
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:inline-flex">
            {ROUND_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleSizeChange(size)}
                className={cn(
                  "h-8 cursor-pointer rounded-lg px-2.5 text-xs font-bold transition",
                  roundSize === size
                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                    : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                )}
              >
                {size === 0 ? "ครบทุกข้อ" : `${size} ข้อ`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleShuffle}
            title="สุ่มลำดับโจทย์"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Shuffle size={14} />
            <span className="hidden sm:inline">สุ่ม</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {pool.length === 0 ? (
        <div className="surface-card flex flex-col items-center p-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <CheckCircle2 size={24} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {practiceMode === "mistakes"
              ? "ไม่มีข้อที่ตอบผิดค้างอยู่"
              : "ไม่พบโจทย์สำหรับเงื่อนไขที่เลือก"}
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {practiceMode === "mistakes"
              ? "เยี่ยมมาก! ลองสลับกลับไปฝึกโจทย์ทั้งหมด หรือลองโหมดเรียงประโยคดูนะ"
              : "ลองเปลี่ยนตัวกรอง Tense หรือรีเซ็ตเป็นทั้งหมด"}
          </p>
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedTense("all");
                setPracticeMode("all");
                setOverrideIds(null);
                resetRoundState();
              }}
              className="h-10 cursor-pointer rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              แสดงโจทย์ทั้งหมด
            </button>
            <Link
              href="/builder"
              className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              ไปโหมดเรียงประโยค
            </Link>
          </div>
        </div>
      ) : finished ? (
        <SessionSummary
          title="นักสืบ V2 vs V3"
          results={results}
          onRetryAll={() => {
            setOverrideIds(null);
            setSessionNonce((n) => n + 1);
            resetRoundState();
          }}
          onRetryMistakes={() => {
            const wrongIds = results
              .filter((r) => !r.isCorrect)
              .map((r) => r.id);
            setOverrideIds(wrongIds);
            resetRoundState();
          }}
        />
      ) : (
        question &&
        tense && (
          <div className="surface-card animate-fade-in-up overflow-hidden">
            {/* Progress Track */}
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                    ข้อ {index + 1} / {pool.length}
                  </span>
                  <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                    วิเคราะห์รูปกริยาและ Tense
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setHint(true)}
                  disabled={hint}
                  className={cn(
                    "inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition",
                    hint
                      ? "cursor-default border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/15 dark:hover:text-amber-300",
                  )}
                >
                  <Lightbulb size={15} />
                  <span>{hint ? "เปิดคำใบ้แล้ว" : "ขอคำใบ้ (H)"}</span>
                </button>
              </div>

              {/* Sentence Box */}
              <div className="surface-subtle mt-5 flex min-h-[104px] flex-wrap items-center justify-center rounded-2xl p-6 text-center text-2xl leading-relaxed font-extrabold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
                {tokens.map((token, i) => {
                  if (token.kind === "target") {
                    return (
                      <span
                        key={i}
                        className="mx-0.5 rounded-lg bg-amber-200/90 px-2 py-0.5 text-amber-900 shadow-sm dark:bg-amber-500/30 dark:text-amber-200"
                      >
                        {token.text}
                      </span>
                    );
                  }
                  if (token.kind === "clue" && hint) {
                    return (
                      <span
                        key={i}
                        className="mx-0.5 rounded-lg bg-violet-200/90 px-2 py-0.5 text-violet-900 dark:bg-violet-500/30 dark:text-violet-200"
                      >
                        {token.text}
                      </span>
                    );
                  }
                  return (
                    <span key={i} className="whitespace-pre-wrap">
                      {token.text}
                    </span>
                  );
                })}
              </div>

              {hint && (
                <div className="animate-pop-in mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <Lightbulb size={16} className="mt-0.5 shrink-0" />
                  <div>
                    สังเกตคำช่วย{" "}
                    <strong className="rounded bg-violet-200/80 px-1.5 py-0.5 text-violet-900 dark:bg-violet-500/30 dark:text-violet-200">
                      {question.clueWords.join(", ")}
                    </strong>{" "}
                    และดูว่ากริยา <strong>{question.targetVerb}</strong>{" "}
                    อยู่หลังกริยาช่วยหรืออยู่หลังประธานโดยตรง
                  </div>
                </div>
              )}

              {/* Questions */}
              <div className="mt-6 space-y-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div>
                  <p className="mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    1. ประโยคนี้เป็น Tense แบบไหน?
                    <span className="ml-2 hidden text-xs font-normal text-slate-400 sm:inline">
                      (กดปุ่ม 1–4 ได้)
                    </span>
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {question.tenseOptions.map((id, optIdx) => {
                      const selected = tenseAnswer === id;
                      const isRightOption = answered && id === question.tenseId;
                      const isWrongChoice =
                        answered && selected && id !== question.tenseId;
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={answered}
                          onClick={() => setTenseAnswer(id)}
                          className={cn(
                            "flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left text-sm font-bold transition",
                            !answered &&
                              !selected &&
                              "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-indigo-500/50",
                            !answered &&
                              selected &&
                              "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200",
                            isRightOption &&
                              "border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200",
                            isWrongChoice &&
                              "border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-200",
                            answered &&
                              !isRightOption &&
                              !isWrongChoice &&
                              "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500",
                          )}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-extrabold text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                            {optIdx + 1}
                          </span>
                          <span className="truncate">{getTense(id).name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    2. กริยา{" "}
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      {question.targetVerb}
                    </span>{" "}
                    คือรูปใด?
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {VERB_FORMS.map((form) => {
                      const selected = formAnswer === form;
                      const isRightOption =
                        answered && form === question.correctVerbForm;
                      const isWrongChoice =
                        answered &&
                        selected &&
                        form !== question.correctVerbForm;
                      return (
                        <button
                          key={form}
                          type="button"
                          disabled={answered}
                          onClick={() => setFormAnswer(form)}
                          className={cn(
                            "h-11 cursor-pointer rounded-xl border text-sm font-extrabold transition",
                            !answered &&
                              !selected &&
                              "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-indigo-500/50",
                            !answered &&
                              selected &&
                              "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200",
                            isRightOption &&
                              "border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-200",
                            isWrongChoice &&
                              "border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-200",
                            answered &&
                              !isRightOption &&
                              !isWrongChoice &&
                              "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500",
                          )}
                        >
                          {form}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Feedback or Submit */}
              {answered ? (
                <div
                  className={cn(
                    "animate-pop-in mt-6 rounded-2xl border p-5",
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50/80 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                      : "border-amber-200 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-500/10",
                  )}
                >
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2
                        size={20}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                    ) : (
                      <XCircle
                        size={20}
                        className="text-amber-600 dark:text-amber-400"
                      />
                    )}
                    <strong className="text-base font-extrabold text-slate-900 dark:text-white">
                      {isCorrect ? "ถูกต้อง! ยอดเยี่ยม" : "ยังไม่ถูก ลองจำสูตรนี้นะ"}
                    </strong>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {question.explanation}
                  </p>
                  <div className="mt-3">
                    <FormulaBadge tense={tense} compact />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white transition hover:bg-indigo-700"
                    >
                      {index + 1 >= pool.length ? "ดูสรุปผลรอบนี้" : "ข้อถัดไป"}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!tenseAnswer || !formAnswer}
                  onClick={check}
                  className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  ตรวจคำตอบ (Enter)
                </button>
              )}

              {/* Quick restart link */}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                <span>คีย์ลัด: 1–4 เลือก Tense · H ขอคำใบ้ · Enter ไปต่อ</span>
                <button
                  type="button"
                  onClick={resetRoundState}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <RotateCcw size={12} /> เริ่มใหม่
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
