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
  Trash2,
  Undo2,
  XCircle,
} from "lucide-react";
import { builderQuestions } from "@/data/builderQuestions";
import { getTense, roleMeta, safeGetTense, tenses } from "@/data/tenses";
import { BuilderBlock, BuilderQuestion } from "@/types/grammar";
import { useProgress } from "@/hooks/useProgress";
import { cn, shuffle, shuffleAvoidingOrder } from "@/lib/utils";
import { FormulaBadge } from "./FormulaBadge";
import { WordChip } from "./WordChip";
import { SessionResultItem, SessionSummary } from "./SessionSummary";

const ROUND_SIZES = [8, 12, 0] as const;

interface BuilderSessionProps {
  tenseFilter?: string;
  initialMode?: "all" | "mistakes";
}

export function BuilderSession({
  tenseFilter,
  initialMode = "all",
}: BuilderSessionProps) {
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
  const [answer, setAnswer] = useState<BuilderBlock[]>([]);
  const [hint, setHint] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<SessionResultItem[]>([]);
  const [finished, setFinished] = useState(false);

  const basePool = useMemo(() => {
    let items: BuilderQuestion[] = builderQuestions;
    if (overrideIds && overrideIds.length > 0) {
      const idSet = new Set(overrideIds);
      items = items.filter((q) => idSet.has(q.id));
    } else {
      if (practiceMode === "mistakes") {
        const mistakeSet = new Set(wrongQuestionIds.builder);
        items = items.filter((q) => mistakeSet.has(q.id));
      }
      if (selectedTense !== "all") {
        items = items.filter((q) => q.tenseId === selectedTense);
      }
    }
    return items;
  }, [overrideIds, practiceMode, selectedTense, wrongQuestionIds.builder]);

  const pool = useMemo(() => {
    const ordered = sessionNonce > 0 ? shuffle(basePool) : basePool;
    return roundSize > 0 && !overrideIds ? ordered.slice(0, roundSize) : ordered;
  }, [basePool, roundSize, sessionNonce, overrideIds]);

  const resetRoundState = useCallback(() => {
    setIndex(0);
    setAnswer([]);
    setHint(false);
    setAnswered(false);
    setResults([]);
    setFinished(false);
  }, []);

  const question = pool[index];
  const tense = question ? getTense(question.tenseId) : null;

  // Always shuffle block bank order per question so answer order is never given away
  const shuffledBlocks = useMemo(() => {
    if (!question) return [];
    const expected = question.answer.join("|");
    return shuffleAvoidingOrder(question.blocks, (candidate) => {
      const prefix = candidate
        .slice(0, question.answer.length)
        .map((b) => b.text)
        .join("|");
      return prefix === expected;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, sessionNonce]);

  const remaining = useMemo(
    () =>
      shuffledBlocks.filter(
        (block) => !answer.some((selected) => selected.id === block.id),
      ),
    [shuffledBlocks, answer],
  );

  const isCorrect =
    Boolean(question) &&
    answer.map((block) => block.text).join("|") === question.answer.join("|");

  const check = useCallback(() => {
    if (!question || answer.length === 0 || answered) return;
    const ok =
      answer.map((block) => block.text).join("|") === question.answer.join("|");
    setAnswered(true);
    setResults((prev) => [
      ...prev,
      {
        id: question.id,
        label: question.prompt,
        correctText: question.answer.join(" "),
        isCorrect: ok,
        usedHint: hint,
      },
    ]);
    recordAttempt({
      mode: "builder",
      questionId: question.id,
      tenseId: question.tenseId,
      isCorrect: ok,
      usedHint: hint,
    });
  }, [question, answer, answered, hint, recordAttempt]);

  const next = useCallback(() => {
    if (index + 1 >= pool.length) {
      setFinished(true);
      return;
    }
    setIndex((v) => v + 1);
    setAnswer([]);
    setHint(false);
    setAnswered(false);
  }, [index, pool.length]);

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
      } else if (event.key === "Backspace" && !answered && answer.length > 0) {
        event.preventDefault();
        setAnswer((prev) => prev.slice(0, -1));
      } else if (event.key === "Enter") {
        if (answered) {
          event.preventDefault();
          next();
        } else if (answer.length > 0) {
          event.preventDefault();
          check();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [question, finished, answered, answer.length, check, next]);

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
          onChange={(e) => {
            setSelectedTense(e.target.value);
            setOverrideIds(null);
            resetRoundState();
          }}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 py-0 text-xs leading-normal font-bold text-slate-700 focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="all">ทุก Tense ({builderQuestions.length} ข้อ)</option>
          {tenses.map((t) => {
            const count = builderQuestions.filter(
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
            onClick={() => {
              setPracticeMode("all");
              setOverrideIds(null);
              resetRoundState();
            }}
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
            onClick={() => {
              setPracticeMode("mistakes");
              setOverrideIds(null);
              resetRoundState();
            }}
            className={cn(
              "h-8 cursor-pointer rounded-lg px-2.5 text-xs font-bold transition",
              practiceMode === "mistakes"
                ? "bg-white text-amber-700 shadow-sm dark:bg-slate-700 dark:text-amber-200"
                : "text-slate-600 dark:text-slate-300",
            )}
          >
            ข้อที่ผิด ({wrongQuestionIds.builder.length})
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:inline-flex">
            {ROUND_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setRoundSize(size);
                  setOverrideIds(null);
                  resetRoundState();
                }}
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
            onClick={() => {
              setOverrideIds(null);
              setSessionNonce((n) => n + 1);
              resetRoundState();
            }}
            title="สุ่มลำดับโจทย์และบล็อกคำ"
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
              ? "ยอดเยี่ยมมาก! ลองสลับกลับไปฝึกโจทย์ทั้งหมด หรือลองโหมดนักสืบดูนะ"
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
              href="/detective"
              className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              ไปโหมดนักสืบ
            </Link>
          </div>
        </div>
      ) : finished ? (
        <SessionSummary
          title="เรียงบล็อกโครงสร้าง"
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
                className="h-full bg-gradient-to-r from-indigo-500 to-teal-500 transition-all duration-300"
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
                    เรียงคำให้เป็นประโยคที่ถูกต้อง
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

              {/* Prompt Box */}
              <div className="surface-subtle relative mt-5 flex min-h-[96px] flex-col items-center justify-center rounded-2xl p-5 text-center">
                <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                  โจทย์ภาษาไทย
                </span>
                <strong className="mt-1 text-lg font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                  {question.prompt}
                </strong>
                <span className="mt-2 inline-flex rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-extrabold text-indigo-700 sm:absolute sm:top-3 sm:right-3 sm:mt-0 dark:bg-indigo-500/20 dark:text-indigo-300">
                  {tense.name}
                </span>
              </div>

              {hint && (
                <div className="animate-pop-in mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <Lightbulb size={16} className="mt-0.5 shrink-0" />
                  <div className="space-y-2">
                    <div>
                      <strong>คำใบ้: </strong>
                      {question.hint}
                    </div>
                    <FormulaBadge tense={tense} compact />
                  </div>
                </div>
              )}

              {/* Answer Slots */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span>ประโยคของคุณ</span>
                  {answer.length > 0 && !answered && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAnswer((prev) => prev.slice(0, -1))}
                        className="inline-flex cursor-pointer items-center gap-1 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                      >
                        <Undo2 size={13} /> ย้อนกลับ
                      </button>
                      <button
                        type="button"
                        onClick={() => setAnswer([])}
                        className="inline-flex cursor-pointer items-center gap-1 text-rose-500 hover:text-rose-600"
                      >
                        <Trash2 size={13} /> ล้าง
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className={cn(
                    "flex min-h-[84px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3.5 transition",
                    answered && isCorrect
                      ? "border-emerald-400 bg-emerald-50/50 dark:border-emerald-500/50 dark:bg-emerald-500/10"
                      : answered && !isCorrect
                        ? "border-rose-400 bg-rose-50/50 dark:border-rose-500/50 dark:bg-rose-500/10"
                        : "border-slate-300 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/40",
                  )}
                >
                  {answer.length === 0 ? (
                    <span className="w-full text-center text-sm text-slate-400 dark:text-slate-500">
                      แตะบล็อกคำด้านล่างเพื่อสร้างประโยค
                    </span>
                  ) : (
                    answer.map((block) => (
                      <WordChip
                        key={block.id}
                        text={block.text}
                        role={block.role}
                        title={roleMeta[block.role].label}
                        disabled={answered}
                        onClick={
                          answered
                            ? undefined
                            : () =>
                                setAnswer((current) =>
                                  current.filter(
                                    (item) => item.id !== block.id,
                                  ),
                                )
                        }
                        className="animate-pop-in"
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Block Bank */}
              <div className="mt-5">
                <div className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  เลือกบล็อกคำ (สุ่มลำดับแล้ว)
                </div>
                <div className="flex min-h-[96px] flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  {remaining.length === 0 ? (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      เลือกครบทุกบล็อกแล้ว
                    </span>
                  ) : (
                    remaining.map((block) => (
                      <WordChip
                        key={block.id}
                        text={block.text}
                        role={block.role}
                        title={roleMeta[block.role].label}
                        disabled={answered}
                        onClick={() =>
                          setAnswer((current) => [...current, block])
                        }
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Role Legend mini */}
              <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                {(
                  ["subject", "aux", "v1", "v2", "v3", "time"] as const
                ).map((role) => (
                  <span key={role} className="inline-flex items-center gap-1">
                    <span className={`h-2 w-2 rounded-full dot-${role}`} />
                    {roleMeta[role].shortLabel}
                  </span>
                ))}
              </div>

              {/* Feedback or Check */}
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
                      {isCorrect ? "ถูกต้อง! เรียงโครงสร้างได้เป๊ะมาก" : "ยังไม่ถูก ลองดูเฉลยด้านล่างนะ"}
                    </strong>
                  </div>
                  {!isCorrect && (
                    <div className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-sm font-bold text-emerald-700 dark:bg-slate-900/70 dark:text-emerald-300">
                      เฉลย: {question.answer.join(" ")}
                    </div>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {question.explanation}
                  </p>
                  <div className="mt-3">
                    <FormulaBadge tense={tense} compact />
                  </div>
                  <div className="mt-4">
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
                  disabled={answer.length === 0}
                  onClick={check}
                  className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  ตรวจคำตอบ (Enter)
                </button>
              )}

              <div className="mt-4 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                <span>คีย์ลัด: Backspace ย้อนกลับ · H ขอคำใบ้ · Enter ไปต่อ</span>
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
