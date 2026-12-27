"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Flame,
  Gauge,
  Layers,
  RotateCcw,
  Shield,
  Shuffle,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  ALL_TENSE_IDS,
  STANDARD_12_TENSE_IDS,
  getTensesByTimeGroup,
  tenseTimeGroups,
  timeGroupMeta,
} from "@/data/tenses";
import {
  Difficulty,
  DifficultyFilter,
  PracticeMode,
  TenseId,
  TenseTimeGroup,
} from "@/types/grammar";
import { cn } from "@/lib/utils";

export interface PracticeConfig {
  difficulty: DifficultyFilter;
  selectedTenses: TenseId[];
  mistakesOnly: boolean;
  roundSize: number; // 6 | 12 | 0 (all)
  shuffleOrder: boolean;
}

interface QuestionSummary {
  id: string;
  tenseId: TenseId;
  difficulty: Difficulty;
}

interface PracticeSetupProps {
  mode: PracticeMode;
  questions: QuestionSummary[];
  wrongIds: string[];
  initialConfig: PracticeConfig;
  onStart: (config: PracticeConfig) => void;
}

const ROUND_SIZES = [6, 12, 0] as const;

const DIFFICULTY_OPTIONS: {
  id: DifficultyFilter;
  label: string;
  sublabel: string;
  detectiveDesc: string;
  builderDesc: string;
  icon: typeof Shield;
  accent: string;
  activeBorder: string;
}[] = [
  {
    id: "easy",
    label: "ง่าย",
    sublabel: "Beginner",
    detectiveDesc: "4 ช้อยส์ · ไฮไลต์คำใบ้อัตโนมัติ",
    builderDesc: "แสดงชื่อ Tense · บล็อกสี · คำหลอกน้อย",
    icon: Shield,
    accent: "text-emerald-600 dark:text-emerald-400",
    activeBorder:
      "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 dark:border-emerald-400 dark:bg-emerald-500/15",
  },
  {
    id: "medium",
    label: "กลาง",
    sublabel: "Standard",
    detectiveDesc: "6 ช้อยส์ (คีย์ลัด 1–6) · ปิดคำใบ้",
    builderDesc: "แสดงชื่อ Tense · บล็อกสี · คำหลอกครบ",
    icon: Gauge,
    accent: "text-amber-600 dark:text-amber-400",
    activeBorder:
      "border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20 dark:border-amber-400 dark:bg-amber-500/15",
  },
  {
    id: "hard",
    label: "ยาก",
    sublabel: "Challenge",
    detectiveDesc: "ครบทุก Tense (12–14 รูป) ให้เลือกเอง",
    builderDesc: "ซ่อนชื่อ Tense · ปิดสีบล็อกคำ",
    icon: Flame,
    accent: "text-rose-600 dark:text-rose-400",
    activeBorder:
      "border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/20 dark:border-rose-400 dark:bg-rose-500/15",
  },
  {
    id: "mixed",
    label: "ผสมทุกระดับ",
    sublabel: "All Tiers",
    detectiveDesc: "รวมง่าย/กลาง/ยาก · 6 ช้อยส์ต่อข้อ",
    builderDesc: "รวมง่าย/กลาง/ยาก · บล็อกสีครบทุกข้อ",
    icon: Layers,
    accent: "text-indigo-600 dark:text-indigo-400",
    activeBorder:
      "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15",
  },
];

function setsEqual(a: TenseId[], b: TenseId[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
}

export function PracticeSetup({
  mode,
  questions,
  wrongIds,
  initialConfig,
  onStart,
}: PracticeSetupProps) {
  const [difficulty, setDifficulty] = useState<DifficultyFilter>(
    initialConfig.difficulty,
  );
  const [selectedTenses, setSelectedTenses] = useState<TenseId[]>(
    initialConfig.selectedTenses,
  );
  const [mistakesOnly, setMistakesOnly] = useState<boolean>(
    initialConfig.mistakesOnly,
  );
  const [roundSize, setRoundSize] = useState<number>(initialConfig.roundSize);
  const [shuffleOrder, setShuffleOrder] = useState<boolean>(
    initialConfig.shuffleOrder,
  );

  const selectedSet = useMemo(() => new Set(selectedTenses), [selectedTenses]);
  const wrongSet = useMemo(() => new Set(wrongIds), [wrongIds]);

  // Pool matching current config
  const matchingQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (mistakesOnly && !wrongSet.has(q.id)) return false;
      if (!selectedSet.has(q.tenseId)) return false;
      if (difficulty !== "mixed" && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [questions, mistakesOnly, wrongSet, selectedSet, difficulty]);

  // Count per tense for current difficulty & mistakesOnly
  const countByTense = useMemo(() => {
    const map = new Map<TenseId, number>();
    for (const q of questions) {
      if (mistakesOnly && !wrongSet.has(q.id)) continue;
      if (difficulty !== "mixed" && q.difficulty !== difficulty) continue;
      map.set(q.tenseId, (map.get(q.tenseId) ?? 0) + 1);
    }
    return map;
  }, [questions, mistakesOnly, wrongSet, difficulty]);

  const effectiveCount =
    roundSize > 0
      ? Math.min(roundSize, matchingQuestions.length)
      : matchingQuestions.length;

  const toggleTense = (id: TenseId) => {
    setSelectedTenses((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleGroup = (group: TenseTimeGroup) => {
    const groupIds = getTensesByTimeGroup(group).map((t) => t.id);
    const allSelected = groupIds.every((id) => selectedSet.has(id));
    if (allSelected) {
      setSelectedTenses((prev) => prev.filter((id) => !groupIds.includes(id)));
    } else {
      setSelectedTenses((prev) => Array.from(new Set([...prev, ...groupIds])));
    }
  };

  const selectPreset = (ids: TenseId[]) => {
    setMistakesOnly(false);
    setSelectedTenses(ids);
  };

  const handleQuickStart = () => {
    onStart({
      difficulty: "medium",
      selectedTenses: STANDARD_12_TENSE_IDS,
      mistakesOnly: false,
      roundSize: 12,
      shuffleOrder: true,
    });
  };

  const handleStart = () => {
    if (matchingQuestions.length === 0) return;
    onStart({
      difficulty,
      selectedTenses,
      mistakesOnly,
      roundSize,
      shuffleOrder,
    });
  };

  const isPreset12 = !mistakesOnly && setsEqual(selectedTenses, STANDARD_12_TENSE_IDS);
  const isPreset14 = !mistakesOnly && setsEqual(selectedTenses, ALL_TENSE_IDS);

  const activeDiffLabel =
    DIFFICULTY_OPTIONS.find((d) => d.id === difficulty)?.label ?? "กลาง";

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Quick Start Bar */}
      <div className="surface-card flex flex-col justify-between gap-3 border-indigo-200/70 bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/50 p-4 sm:flex-row sm:items-center sm:px-5 dark:border-indigo-500/25 dark:from-indigo-950/40 dark:via-slate-900 dark:to-teal-950/30">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Zap size={19} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              ตั้งค่าก่อนเริ่มฝึก หรือกดเริ่มด่วนได้ทันที
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              เลือกระดับความยากและชุด 12 Tenses ที่ต้องการฝึกได้เลย
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleQuickStart}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Sparkles size={14} />
          เริ่มด่วน (12 Tenses · กลาง)
        </button>
      </div>

      {/* Step 1: Difficulty */}
      <section className="surface-card p-5 sm:p-6">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              ขั้นตอน 1 / 3
            </span>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              เลือกระดับความยาก
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {mode === "detective" ? "โหมดนักสืบ V2/V3" : "โหมดเรียงประโยค"}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DIFFICULTY_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = difficulty === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDifficulty(opt.id)}
                className={cn(
                  "flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all",
                  active
                    ? opt.activeBorder
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700",
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-sm font-extrabold",
                      active ? opt.accent : "text-slate-800 dark:text-slate-100",
                    )}
                  >
                    <Icon size={16} />
                    {opt.label}
                  </span>
                  <span className="text-[10px] font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                    {opt.sublabel}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {mode === "detective" ? opt.detectiveDesc : opt.builderDesc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Tense Picker */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              ขั้นตอน 2 / 3
            </span>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              เลือก Tense ที่ต้องการฝึก ({selectedTenses.length} / {ALL_TENSE_IDS.length})
            </h2>
          </div>

          {/* Preset Pills */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => selectPreset(STANDARD_12_TENSE_IDS)}
              className={cn(
                "h-8 cursor-pointer rounded-xl border px-3 text-xs font-bold transition",
                isPreset12
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
              )}
            >
              ครบ 12 Tenses
            </button>
            <button
              type="button"
              onClick={() => selectPreset(ALL_TENSE_IDS)}
              className={cn(
                "h-8 cursor-pointer rounded-xl border px-3 text-xs font-bold transition",
                isPreset14
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
              )}
            >
              ทั้งหมด 14 รูป (+Passive)
            </button>
            {tenseTimeGroups.map((group) => {
              const ids = getTensesByTimeGroup(group).map((t) => t.id);
              const active = !mistakesOnly && setsEqual(selectedTenses, ids);
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => selectPreset(ids)}
                  className={cn(
                    "h-8 cursor-pointer rounded-xl border px-2.5 text-xs font-bold transition",
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
                  )}
                >
                  {timeGroupMeta[group].label} ({ids.length})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                const next = !mistakesOnly;
                setMistakesOnly(next);
                if (next) {
                  setSelectedTenses(ALL_TENSE_IDS);
                  setDifficulty("mixed");
                }
              }}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-xs font-bold transition",
                mistakesOnly
                  ? "border-amber-500 bg-amber-500 text-white shadow-sm"
                  : "border-amber-200 bg-amber-50/70 text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
              )}
            >
              <RotateCcw size={12} />
              ข้อที่ผิด ({wrongIds.length})
            </button>
          </div>
        </div>

        {/* Grouped Multi-Select Tense Grid */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {tenseTimeGroups.map((group) => {
            const groupTenses = getTensesByTimeGroup(group);
            const allInGroup = groupTenses.every((t) => selectedSet.has(t.id));
            return (
              <div
                key={group}
                className="surface-subtle rounded-2xl p-3.5 sm:p-4"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                      timeGroupMeta[group].badgeClass,
                    )}
                  >
                    {timeGroupMeta[group].label} · {timeGroupMeta[group].thaiLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className="cursor-pointer text-[11px] font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {allInGroup ? "ยกเลิกทั้งกลุ่ม" : "เลือกทั้งกลุ่ม"}
                  </button>
                </div>

                <div className="grid gap-2">
                  {groupTenses.map((tense) => {
                    const checked = selectedSet.has(tense.id);
                    const count = countByTense.get(tense.id) ?? 0;
                    return (
                      <button
                        key={tense.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleTense(tense.id)}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition",
                          checked
                            ? "border-indigo-400 bg-white shadow-sm dark:border-indigo-400/70 dark:bg-slate-900"
                            : "border-transparent bg-white/50 text-slate-500 hover:border-slate-200 hover:bg-white dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-slate-700",
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={cn(
                              "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition",
                              checked
                                ? "border-indigo-600 bg-indigo-600 text-white"
                                : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800",
                            )}
                          >
                            {checked && <Check size={12} strokeWidth={3} />}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={cn(
                                "truncate text-xs font-extrabold",
                                checked
                                  ? "text-slate-900 dark:text-white"
                                  : "text-slate-600 dark:text-slate-300",
                              )}
                            >
                              {tense.name}
                            </div>
                            <div className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                              {tense.thaiName}
                            </div>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold",
                            count > 0
                              ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                              : "bg-slate-100/60 text-slate-400 dark:bg-slate-800/50 dark:text-slate-500",
                          )}
                        >
                          {count} ข้อ
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Step 3: Round Size, Shuffle & Launch */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              ขั้นตอน 3 / 3
            </span>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
              จำนวนข้อและลำดับโจทย์
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/80">
              {ROUND_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setRoundSize(size)}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg px-3 text-xs font-extrabold transition",
                    roundSize === size
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700",
                  )}
                >
                  {size === 0 ? "ครบทุกข้อ" : `${size} ข้อ`}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={shuffleOrder}
              onClick={() => setShuffleOrder((v) => !v)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition",
                shuffleOrder
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
              )}
            >
              <Shuffle size={14} />
              สุ่มลำดับ: {shuffleOrder ? "เปิด" : "ปิด"}
            </button>
          </div>
        </div>

        {/* Empty Warning Helper */}
        {matchingQuestions.length === 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <span>
              {mistakesOnly
                ? "ยังไม่มีข้อที่ตอบผิดตรงตามเงื่อนไขที่เลือก"
                : selectedTenses.length === 0
                  ? "กรุณาเลือกอย่างน้อย 1 Tense เพื่อเริ่มทำข้อสอบ"
                  : "ไม่พบโจทย์ในเงื่อนไขนี้ ลองเปลี่ยนเป็นผสมทุกระดับหรือเลือกครบ 12 Tenses"}
            </span>
            <div className="flex gap-2">
              {mistakesOnly && (
                <button
                  type="button"
                  onClick={() => setMistakesOnly(false)}
                  className="cursor-pointer rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-white hover:bg-amber-600"
                >
                  ฝึกโจทย์ปกติ
                </button>
              )}
              {selectedTenses.length === 0 && (
                <button
                  type="button"
                  onClick={() => selectPreset(STANDARD_12_TENSE_IDS)}
                  className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
                >
                  เลือกครบ 12 Tenses
                </button>
              )}
              {selectedTenses.length > 0 && difficulty !== "mixed" && (
                <button
                  type="button"
                  onClick={() => setDifficulty("mixed")}
                  className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
                >
                  สลับเป็นผสมทุกระดับ
                </button>
              )}
            </div>
          </div>
        )}

        {/* Primary Launch Bar */}
        <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-slate-200/80 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            สรุปชุดข้อสอบ:{" "}
            <strong className="text-slate-900 dark:text-white">
              ระดับ{activeDiffLabel}
            </strong>{" "}
            ·{" "}
            <strong className="text-slate-900 dark:text-white">
              {selectedTenses.length} Tense
            </strong>{" "}
            · พร้อมฝึก{" "}
            <strong className="text-indigo-600 dark:text-indigo-400">
              {effectiveCount} ข้อ
            </strong>
            {matchingQuestions.length > effectiveCount &&
              ` (สุ่มจาก ${matchingQuestions.length} ข้อ)`}
          </div>

          <button
            type="button"
            disabled={effectiveCount === 0}
            onClick={handleStart}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-7 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
          >
            เริ่มทำข้อสอบ ({effectiveCount} ข้อ)
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
