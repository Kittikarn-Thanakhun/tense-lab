"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Undo2,
  XCircle,
} from "lucide-react";
import { builderQuestions } from "@/data/builderQuestions";
import {
  ALL_TENSE_IDS,
  STANDARD_12_TENSE_IDS,
  difficultyMeta,
  getTense,
  roleMeta,
  safeGetTense,
} from "@/data/tenses";
import { BuilderBlock, BuilderQuestion } from "@/types/grammar";
import { useProgress } from "@/hooks/useProgress";
import { useAudio } from "@/components/AudioProvider";
import { cn, seededShuffleAvoidingOrder, shuffle } from "@/lib/utils";
import { FormulaBadge } from "./FormulaBadge";
import { PracticeConfig, PracticeSetup } from "./PracticeSetup";
import { SpeakButton } from "./SpeakButton";
import { WordChip } from "./WordChip";
import { SessionResultItem, SessionSummary } from "./SessionSummary";

const DIFFICULTY_LABEL: Record<PracticeConfig["difficulty"], string> = {
  easy: "ง่าย",
  medium: "กลาง",
  hard: "ยาก",
  mixed: "ผสมทุกระดับ",
};

interface BuilderSessionProps {
  tenseFilter?: string;
  initialMode?: "all" | "mistakes";
}

function buildInitialConfig(
  tenseFilter?: string,
  initialMode: "all" | "mistakes" = "all",
): PracticeConfig {
  const validTense = tenseFilter ? safeGetTense(tenseFilter) : undefined;
  if (initialMode === "mistakes") {
    return {
      difficulty: "mixed",
      selectedTenses: ALL_TENSE_IDS,
      mistakesOnly: true,
      roundSize: 0,
      shuffleOrder: true,
    };
  }
  if (validTense) {
    return {
      difficulty: "mixed",
      selectedTenses: [validTense.id],
      mistakesOnly: false,
      roundSize: 0,
      shuffleOrder: false,
    };
  }
  return {
    difficulty: "medium",
    selectedTenses: STANDARD_12_TENSE_IDS,
    mistakesOnly: false,
    roundSize: 12,
    shuffleOrder: true,
  };
}

function selectQuestionsForConfig(
  config: PracticeConfig,
  wrongIds: string[],
  forceShuffle = false,
): BuilderQuestion[] {
  const selectedSet = new Set(config.selectedTenses);
  const wrongSet = new Set(wrongIds);
  const filtered = builderQuestions.filter((q) => {
    if (config.mistakesOnly && !wrongSet.has(q.id)) return false;
    if (!selectedSet.has(q.tenseId)) return false;
    if (config.difficulty !== "mixed" && q.difficulty !== config.difficulty) {
      return false;
    }
    return true;
  });
  const ordered =
    config.shuffleOrder || forceShuffle ? shuffle(filtered) : filtered;
  return config.roundSize > 0 ? ordered.slice(0, config.roundSize) : ordered;
}

export function BuilderSession({
  tenseFilter,
  initialMode = "all",
}: BuilderSessionProps) {
  const { recordAttempt, wrongQuestionIds } = useProgress();
  const { playSound, stop: stopSpeech } = useAudio();

  const [phase, setPhase] = useState<"setup" | "playing">("setup");
  const [activeConfig, setActiveConfig] = useState<PracticeConfig>(() =>
    buildInitialConfig(tenseFilter, initialMode),
  );
  const [pool, setPool] = useState<BuilderQuestion[]>([]);
  const [roundNonce, setRoundNonce] = useState(0);

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<BuilderBlock[]>([]);
  const [hint, setHint] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<SessionResultItem[]>([]);
  const [finished, setFinished] = useState(false);

  const resetQuestionState = useCallback(() => {
    stopSpeech();
    setIndex(0);
    setAnswer([]);
    setHint(false);
    setAnswered(false);
    setResults([]);
    setFinished(false);
  }, [stopSpeech]);

  const startSession = useCallback(
    (config: PracticeConfig, customPool?: BuilderQuestion[]) => {
      const nextPool =
        customPool ?? selectQuestionsForConfig(config, wrongQuestionIds.builder);
      setActiveConfig(config);
      setPool(nextPool);
      setRoundNonce((n) => n + 1);
      resetQuestionState();
      setPhase("playing");
    },
    [resetQuestionState, wrongQuestionIds.builder],
  );

  const handleReturnToSetup = useCallback(() => {
    stopSpeech();
    setPhase("setup");
  }, [stopSpeech]);

  const question = pool[index];
  const tense = question ? getTense(question.tenseId) : null;

  const isEasyMode = activeConfig.difficulty === "easy";
  const isHardMode = activeConfig.difficulty === "hard";
  const maskBlocks = isHardMode && !answered;

  // Easy mode keeps at most 1 distractor block; deterministic seeded shuffle avoids hydration mismatch
  const shuffledBlocks = useMemo(() => {
    if (!question) return [];
    let blocks = question.blocks;
    if (isEasyMode) {
      const answerBlocks = blocks.filter((b) => !b.id.includes("-d"));
      const distractors = blocks.filter((b) => b.id.includes("-d")).slice(0, 1);
      blocks = [...answerBlocks, ...distractors];
    }
    const expected = question.answer.join("|");
    return seededShuffleAvoidingOrder(
      blocks,
      `${question.id}-${roundNonce}-${activeConfig.difficulty}`,
      (candidate) => {
        const prefix = candidate
          .slice(0, question.answer.length)
          .map((b) => b.text)
          .join("|");
        return prefix === expected;
      },
    );
  }, [question, isEasyMode, roundNonce, activeConfig.difficulty]);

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
    playSound(ok ? "correct" : "wrong");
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
  }, [question, answer, answered, hint, playSound, recordAttempt]);

  const next = useCallback(() => {
    stopSpeech();
    if (index + 1 >= pool.length) {
      setFinished(true);
      return;
    }
    setIndex((v) => v + 1);
    setAnswer([]);
    setHint(false);
    setAnswered(false);
  }, [index, pool.length, stopSpeech]);

  useEffect(() => {
    if (phase !== "playing" || !question || finished) return;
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
  }, [phase, question, finished, answered, answer.length, check, next]);

  if (phase === "setup") {
    return (
      <PracticeSetup
        mode="builder"
        questions={builderQuestions}
        wrongIds={wrongQuestionIds.builder}
        initialConfig={activeConfig}
        onStart={(config) => startSession(config)}
      />
    );
  }

  const progressPct =
    pool.length > 0
      ? Math.round(((index + (answered ? 1 : 0)) / pool.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Active Session Top Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-2.5 p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReturnToSetup}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/40"
          >
            <SlidersHorizontal size={14} />
            เปลี่ยนการตั้งค่า
          </button>

          <span
            className={cn(
              "inline-flex h-8 items-center rounded-xl px-2.5 text-xs font-extrabold",
              activeConfig.difficulty === "mixed"
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                : difficultyMeta[activeConfig.difficulty].badgeClass,
            )}
          >
            ระดับ{DIFFICULTY_LABEL[activeConfig.difficulty]}
          </span>

          <span className="inline-flex h-8 items-center rounded-xl bg-slate-100 px-2.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {activeConfig.mistakesOnly
              ? "โหมดทบทวนข้อที่ผิด"
              : activeConfig.selectedTenses.length === 1
                ? getTense(activeConfig.selectedTenses[0]).name
                : `${activeConfig.selectedTenses.length} Tense`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            const reshuffled = selectQuestionsForConfig(
              activeConfig,
              wrongQuestionIds.builder,
              true,
            );
            startSession(activeConfig, reshuffled);
          }}
          title="สุ่มโจทย์รอบใหม่"
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Shuffle size={14} />
          สุ่มรอบใหม่
        </button>
      </div>

      {finished ? (
        <SessionSummary
          title={`เรียงบล็อกโครงสร้าง · ระดับ${DIFFICULTY_LABEL[activeConfig.difficulty]}`}
          results={results}
          onRetryAll={() => {
            const reshuffled = selectQuestionsForConfig(
              activeConfig,
              wrongQuestionIds.builder,
              true,
            );
            startSession(activeConfig, reshuffled);
          }}
          onRetryMistakes={() => {
            const wrongIdSet = new Set(
              results.filter((r) => !r.isCorrect).map((r) => r.id),
            );
            const wrongPool = pool.filter((q) => wrongIdSet.has(q.id));
            startSession(activeConfig, wrongPool);
          }}
          onChangeSettings={handleReturnToSetup}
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                      ข้อ {index + 1} / {pool.length}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                        difficultyMeta[question.difficulty].badgeClass,
                      )}
                    >
                      {difficultyMeta[question.difficulty].label}
                    </span>
                    {maskBlocks && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                        <EyeOff size={10} />
                        ซ่อนชื่อ Tense & สีบล็อก
                      </span>
                    )}
                  </div>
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
                {!maskBlocks ? (
                  <span className="mt-2 inline-flex rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-extrabold text-indigo-700 sm:absolute sm:top-3 sm:right-3 sm:mt-0 dark:bg-indigo-500/20 dark:text-indigo-300">
                    {tense.name}
                  </span>
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 sm:absolute sm:top-3 sm:right-3 sm:mt-0 dark:bg-slate-700 dark:text-slate-300">
                    <EyeOff size={11} />
                    ซ่อนชื่อ Tense
                  </span>
                )}
              </div>

              {hint && (
                <div className="animate-pop-in mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <Lightbulb size={16} className="mt-0.5 shrink-0" />
                  <div className="space-y-2">
                    <div>
                      <strong>คำใบ้ ({tense.name}): </strong>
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
                        masked={maskBlocks}
                        title={roleMeta[block.role].label}
                        disabled={answered}
                        onClick={
                          answered
                            ? undefined
                            : () => {
                                playSound("tap");
                                setAnswer((current) =>
                                  current.filter(
                                    (item) => item.id !== block.id,
                                  ),
                                );
                              }
                        }
                        className="animate-pop-in"
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Block Bank */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span>เลือกบล็อกคำ (สุ่มลำดับแล้ว)</span>
                  {maskBlocks && (
                    <span className="text-[11px] font-semibold text-rose-500 dark:text-rose-400">
                      เปิดสีเฉลยหลังตรวจคำตอบ
                    </span>
                  )}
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
                        masked={maskBlocks}
                        title={roleMeta[block.role].label}
                        disabled={answered}
                        onClick={() => {
                          playSound("tap");
                          setAnswer((current) => [...current, block]);
                        }}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Role Legend mini (hidden in Hard mode before answering) */}
              {!maskBlocks && (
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
              )}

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
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                        {isCorrect
                          ? "ถูกต้อง! เรียงโครงสร้างได้เป๊ะมาก"
                          : "ยังไม่ถูก ลองดูเฉลยด้านล่างนะ"}
                      </strong>
                    </div>
                    <SpeakButton
                      id={`builder-answer-${question.id}`}
                      text={question.answer.join(" ")}
                      size="sm"
                      label="ฟังประโยคที่ถูก"
                    />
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

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500">
                <span>
                  คีย์ลัด: Backspace ย้อนกลับ · H ขอคำใบ้ · Enter ไปต่อ
                </span>
                <button
                  type="button"
                  onClick={resetQuestionState}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <RotateCcw size={12} /> เริ่มรอบนี้ใหม่
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
