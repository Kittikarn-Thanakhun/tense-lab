"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  SlidersHorizontal,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { useAudio } from "./AudioProvider";
import { useProgress } from "@/hooks/useProgress";

export interface SessionResultItem {
  id: string;
  label: string;
  correctText: string;
  isCorrect: boolean;
  usedHint: boolean;
}

interface SessionSummaryProps {
  title: string;
  results: SessionResultItem[];
  onRetryAll: () => void;
  onRetryMistakes: () => void;
  onChangeSettings?: () => void;
}

export function SessionSummary({
  title,
  results,
  onRetryAll,
  onRetryMistakes,
  onChangeSettings,
}: SessionSummaryProps) {
  const { playSound } = useAudio();
  const { dailyGoalProgress } = useProgress();
  const playedRef = useRef(false);

  useEffect(() => {
    if (!playedRef.current) {
      playedRef.current = true;
      playSound("complete");
    }
  }, [playSound]);

  const total = results.length;
  const correctCount = results.filter((item) => item.isCorrect).length;
  const wrongItems = results.filter((item) => !item.isCorrect);
  const hintCount = results.filter((item) => item.usedHint).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const badgeMessage =
    accuracy === 100
      ? "สมบูรณ์แบบ! ตอบถูกครบทุกข้อ"
      : accuracy >= 80
        ? "ยอดเยี่ยมมาก! เข้าใจโครงสร้างแม่นแล้ว"
        : accuracy >= 50
          ? "ทำได้ดีเลย ทบทวนข้อที่พลาดอีกนิดจะแม่นขึ้น"
          : "เริ่มต้นได้ดี! ลองทบทวนสูตรแล้วลองใหม่อีกครั้งนะ";

  return (
    <div className="surface-card animate-fade-in-up mx-auto max-w-3xl p-6 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
          <Trophy size={30} />
        </div>
        <span className="text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
          สรุปผลรอบฝึก · {title}
        </span>
        <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
          {badgeMessage}
        </h2>

        <div className="mt-6 grid w-full grid-cols-3 gap-3">
          <div className="surface-subtle rounded-2xl p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ความแม่นยำ
            </div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-600 sm:text-3xl dark:text-emerald-400">
              {accuracy}%
            </div>
          </div>
          <div className="surface-subtle rounded-2xl p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ตอบถูก
            </div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              {correctCount}/{total}
            </div>
          </div>
          <div className="surface-subtle rounded-2xl p-4">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Lightbulb size={13} /> ใช้คำใบ้
            </div>
            <div className="mt-1 text-2xl font-extrabold text-amber-600 sm:text-3xl dark:text-amber-400">
              {hintCount}
            </div>
          </div>
        </div>

        {/* Daily Goal Progress Bar */}
        <div className="surface-subtle mt-4 w-full rounded-2xl p-4 text-left">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
              <Target size={14} className="text-indigo-500" />
              เป้าหมายวันนี้
            </span>
            <span
              className={
                dailyGoalProgress.completed
                  ? "font-extrabold text-emerald-600 dark:text-emerald-400"
                  : "font-extrabold text-indigo-600 dark:text-indigo-400"
              }
            >
              {dailyGoalProgress.todayCount} / {dailyGoalProgress.goal} ข้อ
              {dailyGoalProgress.completed ? " · ครบเป้าแล้ว!" : ""}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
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

      {wrongItems.length > 0 && (
        <div className="mt-7">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
            <XCircle size={17} className="text-rose-500" />
            ข้อที่ตอบผิด ({wrongItems.length} ข้อ)
          </h3>
          <div className="space-y-2">
            {wrongItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-3.5 text-sm dark:border-rose-500/25 dark:bg-rose-500/10"
              >
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {item.label}
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  เฉลย: <strong className="text-emerald-700 dark:text-emerald-300">{item.correctText}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {wrongItems.length === 0 && (
        <div className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle2 size={18} />
          ไม่มีข้อที่ตอบผิดในรอบนี้ เก่งมาก!
        </div>
      )}

      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        {wrongItems.length > 0 && (
          <button
            type="button"
            onClick={onRetryMistakes}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-bold text-white transition hover:bg-amber-600"
          >
            <RotateCcw size={16} />
            ฝึกข้อที่ผิดซ้ำ ({wrongItems.length})
          </button>
        )}
        <button
          type="button"
          onClick={onRetryAll}
          className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          <RotateCcw size={16} />
          เริ่มรอบใหม่ (สุ่มลำดับ)
        </button>
        {onChangeSettings && (
          <button
            type="button"
            onClick={onChangeSettings}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <SlidersHorizontal size={16} />
            เปลี่ยนการตั้งค่า
          </button>
        )}
        <Link
          href="/progress"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <BarChart3 size={16} />
          ดูสถิติทั้งหมด
        </Link>
      </div>
    </div>
  );
}
