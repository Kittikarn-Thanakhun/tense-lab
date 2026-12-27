"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Lightbulb,
  XCircle,
} from "lucide-react";
import { builderQuestions } from "@/data/builderQuestions";
import {
  ALL_TENSE_IDS,
  STANDARD_12_TENSE_IDS,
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
  mixed: "ผสม",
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

  // Keyboard shortcuts remain active (H, Backspace, Enter)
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
    <div className="mx-auto max-w-3xl">
      {finished ? (
        <SessionSummary
          title={`เรียงประโยค · ${DIFFICULTY_LABEL[activeConfig.difficulty]}`}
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
          <div className="space-y-4">
            {/* Frameless Focus Top Bar */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReturnToSetup}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ArrowLeft size={14} />
                ตั้งค่า
              </button>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>
                  ข้อ {index + 1} / {pool.length}
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-slate-500 dark:text-slate-400">
                  ระดับ{DIFFICULTY_LABEL[activeConfig.difficulty]}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setHint(true)}
                disabled={hint}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition",
                  hint
                    ? "cursor-default bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                    : "text-slate-500 hover:bg-amber-50 hover:text-amber-700 dark:text-slate-400 dark:hover:bg-amber-500/15 dark:hover:text-amber-300",
                )}
              >
                <Lightbulb size={14} />
                <span>{hint ? "เปิดคำใบ้แล้ว" : "คำใบ้"}</span>
              </button>
            </div>

            {/* Single Clean Question Card */}
            <div className="surface-card animate-fade-in-up overflow-hidden">
              <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-400"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="p-5 sm:p-7">
                {/* Thai Prompt */}
                <div className="surface-subtle flex min-h-[104px] flex-col items-center justify-center rounded-xl px-5 py-6 text-center">
                  <strong className="text-lg font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                    {question.prompt}
                  </strong>
                  <div className="mt-2">
                    {!maskBlocks ? (
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {tense.name}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 dark:text-slate-500">
                        <EyeOff size={12} />
                        ซ่อนชื่อ Tense และสีบล็อก
                      </span>
                    )}
                  </div>
                </div>

                {hint && (
                  <div className="animate-pop-in mt-3 flex items-start gap-2 rounded-xl bg-amber-50/80 px-3.5 py-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                    <Lightbulb size={15} className="mt-0.5 shrink-0" />
                    <div className="space-y-2">
                      <div>
                        <strong>{tense.name}: </strong>
                        {question.hint}
                      </div>
                      <FormulaBadge tense={tense} compact />
                    </div>
                  </div>
                )}

                {/* Answer Slots */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>ประโยคของคุณ</span>
                    {answer.length > 0 && !answered && (
                      <button
                        type="button"
                        onClick={() => setAnswer([])}
                        className="cursor-pointer font-semibold text-slate-400 transition hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                      >
                        ล้างคำตอบ
                      </button>
                    )}
                  </div>

                  <div
                    className={cn(
                      "flex min-h-[80px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed p-3.5 transition",
                      answered && isCorrect
                        ? "border-emerald-400 bg-emerald-50/50 dark:border-emerald-500/50 dark:bg-emerald-500/10"
                        : answered && !isCorrect
                          ? "border-rose-400 bg-rose-50/50 dark:border-rose-500/50 dark:bg-rose-500/10"
                          : "border-slate-200 bg-slate-50/60 dark:border-slate-700/80 dark:bg-slate-800/40",
                    )}
                  >
                    {answer.length === 0 ? (
                      <span className="w-full text-center text-sm text-slate-400 dark:text-slate-500">
                        แตะคำด้านล่างเพื่อเรียงเป็นประโยค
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

                {/* Word Bank */}
                <div className="mt-4 flex min-h-[88px] flex-wrap items-center justify-center gap-2 rounded-xl bg-slate-50/70 p-4 dark:bg-slate-800/30">
                  {remaining.length === 0 ? (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      เลือกครบทุกคำแล้ว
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

                {/* Feedback or Check */}
                {answered ? (
                  <div
                    className={cn(
                      "animate-pop-in mt-6 rounded-xl p-5",
                      isCorrect
                        ? "bg-emerald-50/80 dark:bg-emerald-500/10"
                        : "bg-amber-50/80 dark:bg-amber-500/10",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <CheckCircle2
                            size={18}
                            className="text-emerald-600 dark:text-emerald-400"
                          />
                        ) : (
                          <XCircle
                            size={18}
                            className="text-amber-600 dark:text-amber-400"
                          />
                        )}
                        <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {isCorrect
                            ? "ถูกต้อง! เรียงโครงสร้างได้เป๊ะ"
                            : "ยังไม่ถูก ลองดูเฉลยด้านล่าง"}
                        </strong>
                      </div>
                      <SpeakButton
                        id={`builder-answer-${question.id}`}
                        text={question.answer.join(" ")}
                        size="sm"
                        label="ฟังเฉลย"
                      />
                    </div>
                    {!isCorrect && (
                      <div className="mt-2.5 rounded-lg bg-white/80 px-3 py-2 text-sm font-bold text-emerald-700 dark:bg-slate-900/70 dark:text-emerald-300">
                        {question.answer.join(" ")}
                      </div>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {question.explanation}
                    </p>
                    <div className="mt-3">
                      <FormulaBadge tense={tense} compact />
                    </div>
                    <button
                      type="button"
                      onClick={next}
                      className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white transition hover:bg-indigo-700"
                    >
                      {index + 1 >= pool.length ? "ดูสรุปผล" : "ข้อถัดไป"}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={answer.length === 0}
                    onClick={check}
                    className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ตรวจคำตอบ
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
