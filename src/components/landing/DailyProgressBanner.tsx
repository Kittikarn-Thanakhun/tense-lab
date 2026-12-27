"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Flame } from "lucide-react";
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
  } = useProgress();

  if (loading || attempts.length === 0) return null;

  const totalMistakes =
    wrongQuestionIds.detective.length + wrongQuestionIds.builder.length;
  const weakMeta = weakestTense ? getTense(weakestTense.tenseId) : null;

  const reviewHref =
    totalMistakes > 0
      ? wrongQuestionIds.detective.length > 0
        ? "/detective?mode=mistakes"
        : "/builder?mode=mistakes"
      : weakMeta
        ? `/detective?tense=${weakMeta.id}`
        : "/progress";

  const ctaText =
    totalMistakes > 0
      ? `ทบทวนข้อที่ผิด (${totalMistakes})`
      : weakMeta
        ? `ฝึกต่อ: ${weakMeta.name}`
        : "ดูสถิติ";

  return (
    <section
      aria-label="ความคืบหน้าการฝึกวันนี้"
      className="surface-card animate-fade-in-up mb-8 flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
          {dailyGoalProgress.completed && (
            <CheckCircle2
              size={15}
              className="text-emerald-500 dark:text-emerald-400"
            />
          )}
          วันนี้ {dailyGoalProgress.todayCount}/{dailyGoalProgress.goal} ข้อ
        </span>

        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              dailyGoalProgress.completed ? "bg-emerald-500" : "bg-indigo-600"
            }`}
            style={{ width: `${dailyGoalProgress.pct}%` }}
          />
        </div>

        {streak.current > 0 && (
          <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
            <Flame size={14} className="fill-amber-500 text-amber-500" />
            {streak.current} วัน
          </span>
        )}
      </div>

      <Link
        href={reviewHref}
        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
      >
        {ctaText}
        <ArrowRight size={13} />
      </Link>
    </section>
  );
}
