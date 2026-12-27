"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from "lucide-react";
import { detectiveQuestions } from "@/data/detectiveQuestions";
import {
  ALL_TENSE_IDS,
  STANDARD_12_TENSE_IDS,
  difficultyMeta,
  getTense,
  getTensesByTimeGroup,
  safeGetTense,
  tenseTimeGroups,
  timeGroupMeta,
} from "@/data/tenses";
import { DetectiveQuestion, TenseId, VerbForm } from "@/types/grammar";
import { useProgress } from "@/hooks/useProgress";
import { useAudio } from "@/components/AudioProvider";
import { cn, seededShuffle, shuffle, tokenizeSentence } from "@/lib/utils";
import { FormulaBadge } from "./FormulaBadge";
import { PracticeConfig, PracticeSetup } from "./PracticeSetup";
import { SpeakButton } from "./SpeakButton";
import { SessionResultItem, SessionSummary } from "./SessionSummary";

const VERB_FORMS: VerbForm[] = ["V1", "V2", "V3", "V-ing"];
const VERB_FORM_KEYS = ["Q", "W", "E", "R"] as const;

const DIFFICULTY_LABEL: Record<PracticeConfig["difficulty"], string> = {
  easy: "ง่าย",
  medium: "กลาง",
  hard: "ยาก",
  mixed: "ผสมทุกระดับ",
};

interface DetectiveSessionProps {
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
): DetectiveQuestion[] {
  const selectedSet = new Set(config.selectedTenses);
  const wrongSet = new Set(wrongIds);
  const filtered = detectiveQuestions.filter((q) => {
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

export function DetectiveSession({
  tenseFilter,
  initialMode = "all",
}: DetectiveSessionProps) {
  const { recordAttempt, wrongQuestionIds } = useProgress();
  const { playSound, stop: stopSpeech } = useAudio();

  const [phase, setPhase] = useState<"setup" | "playing">("setup");
  const [activeConfig, setActiveConfig] = useState<PracticeConfig>(() =>
    buildInitialConfig(tenseFilter, initialMode),
  );
  const [pool, setPool] = useState<DetectiveQuestion[]>([]);
  const [roundNonce, setRoundNonce] = useState(0);

  const [index, setIndex] = useState(0);
  const [tenseAnswer, setTenseAnswer] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<SessionResultItem[]>([]);
  const [finished, setFinished] = useState(false);

  const resetQuestionState = useCallback(() => {
    stopSpeech();
    setIndex(0);
    setTenseAnswer("");
    setFormAnswer("");
    setHint(false);
    setAnswered(false);
    setResults([]);
    setFinished(false);
  }, [stopSpeech]);

  const startSession = useCallback(
    (config: PracticeConfig, customPool?: DetectiveQuestion[]) => {
      const nextPool =
        customPool ??
        selectQuestionsForConfig(config, wrongQuestionIds.detective);
      setActiveConfig(config);
      setPool(nextPool);
      setRoundNonce((n) => n + 1);
      resetQuestionState();
      setPhase("playing");
    },
    [resetQuestionState, wrongQuestionIds.detective],
  );

  const handleReturnToSetup = useCallback(() => {
    stopSpeech();
    setPhase("setup");
  }, [stopSpeech]);

  const question = pool[index];
  const tense = question ? getTense(question.tenseId) : null;

  const isEasyMode = activeConfig.difficulty === "easy";
  const isHardMode = activeConfig.difficulty === "hard";

  // Hard mode shows full 12 tenses (or 14 if Passive is included in active pool/config)
  const hardGroups = useMemo(() => {
    const includesPassive =
      activeConfig.selectedTenses.some(
        (id) => getTense(id).timeGroup === "Passive",
      ) ||
      pool.some((q) => getTense(q.tenseId).timeGroup === "Passive");
    return includesPassive
      ? tenseTimeGroups
      : tenseTimeGroups.filter((g) => g !== "Passive");
  }, [activeConfig.selectedTenses, pool]);

  // Options for Easy (4) and Medium/Mixed (6)
  const displayedOptions = useMemo<TenseId[]>(() => {
    if (!question || isHardMode) return [];
    const targetCount = isEasyMode ? 4 : 6;
    const sliced = question.tenseOptions.slice(0, targetCount);
    const ensured = sliced.includes(question.tenseId)
      ? sliced
      : [question.tenseId, ...sliced.slice(0, targetCount - 1)];
    return seededShuffle(ensured, `${question.id}-${roundNonce}-${targetCount}`);
  }, [question, isEasyMode, isHardMode, roundNonce]);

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
    playSound(ok ? "correct" : "wrong");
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
  }, [
    question,
    tenseAnswer,
    formAnswer,
    answered,
    hint,
    playSound,
    recordAttempt,
  ]);

  const next = useCallback(() => {
    stopSpeech();
    if (index + 1 >= pool.length) {
      setFinished(true);
      return;
    }
    setIndex((v) => v + 1);
    setTenseAnswer("");
    setFormAnswer("");
    setHint(false);
    setAnswered(false);
  }, [index, pool.length, stopSpeech]);

  // Keyboard shortcuts: 1-4 (easy) / 1-6 (medium/mixed) for tense, Q/W/E/R for verb form, H for hint, Enter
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
      const lowerKey = event.key.toLowerCase();
      if (lowerKey === "h") {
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
      } else if (
        !answered &&
        !isHardMode &&
        ["1", "2", "3", "4", "5", "6"].includes(event.key)
      ) {
        const option = displayedOptions[Number(event.key) - 1];
        if (option) setTenseAnswer(option);
      } else if (!answered && ["q", "w", "e", "r"].includes(lowerKey)) {
        const idx = ["q", "w", "e", "r"].indexOf(lowerKey);
        const form = VERB_FORMS[idx];
        if (form) setFormAnswer(form);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    question,
    finished,
    answered,
    isHardMode,
    displayedOptions,
    tenseAnswer,
    formAnswer,
    check,
    next,
  ]);

  if (phase === "setup") {
    return (
      <PracticeSetup
        mode="detective"
        questions={detectiveQuestions}
        wrongIds={wrongQuestionIds.detective}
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
              wrongQuestionIds.detective,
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
          title={`นักสืบ V2/V3 · ระดับ${DIFFICULTY_LABEL[activeConfig.difficulty]}`}
          results={results}
          onRetryAll={() => {
            const reshuffled = selectQuestionsForConfig(
              activeConfig,
              wrongQuestionIds.detective,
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
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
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
                    {isEasyMode && (
                      <span className="hidden items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 sm:inline-flex dark:bg-violet-500/20 dark:text-violet-300">
                        <Sparkles size={10} />
                        ไฮไลต์คำใบ้อัตโนมัติ
                      </span>
                    )}
                  </div>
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
              <div className="surface-subtle mt-5 flex min-h-[118px] flex-col items-center justify-center gap-3.5 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-center text-center text-2xl leading-relaxed font-extrabold tracking-tight text-slate-900 sm:text-[28px] dark:text-white">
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
                    if (token.kind === "clue" && (hint || isEasyMode)) {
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
                <SpeakButton
                  id={`detective-${question.id}`}
                  text={question.sentence}
                  size="sm"
                  label="ฟังประโยค"
                />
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
                    อยู่หลังกริยาช่วย (have/has/had/will/V.to be) หรืออยู่หลังประธานโดยตรง
                  </div>
                </div>
              )}

              {/* Questions */}
              <div className="mt-6 space-y-5 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div>
                  <p className="mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    1. ประโยคนี้เป็น Tense แบบไหน?
                    {!isHardMode ? (
                      <span className="ml-2 hidden text-xs font-normal text-slate-400 sm:inline">
                        (กดปุ่ม 1–{displayedOptions.length} ได้)
                      </span>
                    ) : (
                      <span className="ml-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        (โหมดยาก · เลือกจากครบทุก Tense)
                      </span>
                    )}
                  </p>

                  {isHardMode ? (
                    /* Full 12 / 14 Tense Grouped Selector */
                    <div className="space-y-3">
                      {hardGroups.map((group) => {
                        const groupTenses = getTensesByTimeGroup(group);
                        return (
                          <div
                            key={group}
                            className="surface-subtle rounded-2xl p-3"
                          >
                            <div className="mb-2 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                              {timeGroupMeta[group].label} ·{" "}
                              {timeGroupMeta[group].thaiLabel}
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                              {groupTenses.map((opt) => {
                                const selected = tenseAnswer === opt.id;
                                const isRightOption =
                                  answered && opt.id === question.tenseId;
                                const isWrongChoice =
                                  answered &&
                                  selected &&
                                  opt.id !== question.tenseId;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    disabled={answered}
                                    onClick={() => setTenseAnswer(opt.id)}
                                    className={cn(
                                      "flex min-h-[44px] cursor-pointer flex-col justify-center rounded-xl border px-3 py-2 text-left transition",
                                      !answered &&
                                        !selected &&
                                        "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500/50",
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
                                        "border-slate-200 bg-slate-50/70 text-slate-400 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500",
                                    )}
                                  >
                                    <span className="text-xs leading-tight font-extrabold">
                                      {opt.name}
                                    </span>
                                    <span className="mt-0.5 text-[10px] opacity-75">
                                      {opt.thaiName}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* 4 Choices (Easy) or 6 Choices (Medium / Mixed) */
                    <div
                      className={cn(
                        "grid gap-2.5",
                        displayedOptions.length === 6
                          ? "sm:grid-cols-2 lg:grid-cols-3"
                          : "sm:grid-cols-2",
                      )}
                    >
                      {displayedOptions.map((id, optIdx) => {
                        const selected = tenseAnswer === id;
                        const isRightOption =
                          answered && id === question.tenseId;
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
                  )}
                </div>

                <div>
                  <p className="mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
                    2. กริยา{" "}
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      {question.targetVerb}
                    </span>{" "}
                    คือรูปใด?
                    <span className="ml-2 hidden text-xs font-normal text-slate-400 sm:inline">
                      (กดปุ่ม Q/W/E/R ได้)
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {VERB_FORMS.map((form, formIdx) => {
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
                            "relative flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-extrabold transition",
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
                          <span className="hidden h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] font-extrabold text-slate-500 sm:inline-flex dark:bg-slate-700 dark:text-slate-300">
                            {VERB_FORM_KEYS[formIdx]}
                          </span>
                          <span>{form}</span>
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
                      {isCorrect
                        ? "ถูกต้อง! ยอดเยี่ยม"
                        : "ยังไม่ถูก ลองจำสูตรนี้นะ"}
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

              {/* Footer Shortcuts */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500">
                <span>
                  {isHardMode
                    ? "คีย์ลัด: Q/W/E/R เลือกรูปกริยา · H คำใบ้ · Enter ไปต่อ"
                    : `คีย์ลัด: 1–${displayedOptions.length} เลือก Tense · Q/W/E/R เลือกรูปกริยา · H คำใบ้ · Enter ไปต่อ`}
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
