"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudAlert,
  Flame,
  HardDrive,
  Loader2,
  RotateCcw,
  Target,
} from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { getTense } from "@/data/tenses";

export function DailyProgressBanner() {
  const {
    attempts,
    loading,
    streak,
    dailyGoalProgress,
    wrongQuestionIds,
    weakestTense,
    syncStatus,
  } = useProgress();

  if (loading || attempts.length === 0) return null;

  const totalMistakes =
    wrongQuestionIds.detective.length + wrongQuestionIds.builder.length;
  const correct = attempts.filter((a) => a.isCorrect).length;
  const accuracy = Math.round((correct / attempts.length) * 100);
  const weakMeta = weakestTense ? getTense(weakestTense.tenseId) : null;

  const reviewHref =
    totalMistakes > 0
      ? wrongQuestionIds.detective.length > 0
        ? "/detective?mode=mistakes"
        : "/builder?mode=mistakes"
      : weakMeta
        ? `/detective?tense=${weakMeta.id}`
        : "/progress";

  return (
    <section
      aria-label="ความคืบหน้าการฝึกวันนี้"
      className="surface-card animate-fade-in-up mb-6 flex flex-col gap-4 border-indigo-200/70 bg-gradient-to-r from-white via-indigo-50/40 to-teal-50/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:border-indigo-500/25 dark:from-slate-900 dark:via-indigo-950/35 dark:to-teal-950/25"
    >
      <div className="flex flex-1 flex-wrap items-center gap-4">
        {/* Daily Goal Ring / Progress */}
        <div className="flex min-w-[200px] flex-1 items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${
              dailyGoalProgress.completed
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
            }`}
          >
            {dailyGoalProgress.completed ? (
              <CheckCircle2 size={22} />
            ) : (
              `${dailyGoalProgress.pct}%`
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                {dailyGoalProgress.completed
                  ? "ครบเป้าหมายวันนี้แล้ว!"
                  : `เป้าหมายวันนี้ ${dailyGoalProgress.todayCount}/${dailyGoalProgress.goal} ข้อ`}
              </span>
              <span className="hidden items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
                {syncStatus === "synced" ? (
                  <>
                    <Cloud size={11} className="text-emerald-500" />
                    คลาวด์ซิงค์แล้ว
                  </>
                ) : syncStatus === "syncing" ? (
                  <>
                    <Loader2
                      size={11}
                      className="animate-spin text-indigo-500"
                    />
                    กำลังซิงค์
                  </>
                ) : syncStatus === "error" ? (
                  <>
                    <CloudAlert size={11} className="text-amber-500" />
                    บันทึกในเครื่อง
                  </>
                ) : (
                  <>
                    <HardDrive size={11} className="text-slate-400" />
                    Guest Mode
                  </>
                )}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full max-w-[240px] overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  dailyGoalProgress.completed
                    ? "bg-emerald-500"
                    : "bg-gradient-to-r from-indigo-500 to-teal-500"
                }`}
                style={{ width: `${dailyGoalProgress.pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 font-extrabold text-amber-600 dark:text-amber-400">
            <Flame size={15} className="fill-amber-500 text-amber-500" />
            <span>{streak.current} วัน</span>
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="font-bold text-slate-600 dark:text-slate-300">
            แม่นยำ{" "}
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
              {accuracy}%
            </span>
          </div>
        </div>
      </div>

      {/* Contextual CTA */}
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={reviewHref}
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
            totalMistakes > 0
              ? "bg-amber-500 text-white shadow-sm hover:bg-amber-600"
              : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
          }`}
        >
          {totalMistakes > 0 ? (
            <>
              <RotateCcw size={13} />
              ทบทวนข้อที่ผิด ({totalMistakes})
            </>
          ) : weakMeta ? (
            <>
              <Target size={13} />
              ฝึกต่อ: {weakMeta.name}
            </>
          ) : (
            <>
              ดูสถิติของฉัน
              <ArrowRight size={13} />
            </>
          )}
        </Link>
      </div>
    </section>
  );
}
