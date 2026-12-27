"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Blocks,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudAlert,
  Flame,
  HardDrive,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { DAILY_GOAL_OPTIONS } from "@/lib/schemas";
import {
  getTense,
  getTensesByTimeGroup,
  tenseTimeGroups,
  timeGroupMeta,
} from "@/data/tenses";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { cn } from "@/lib/utils";

export default function ProgressPage() {
  const {
    attempts,
    loading,
    syncStatus,
    syncError,
    dailyGoal,
    setDailyGoal,
    dailyGoalProgress,
    streak,
    wrongQuestionIds,
    weakestTense,
    clearProgress,
  } = useProgress();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const correct = attempts.filter((item) => item.isCorrect).length;
  const accuracy = attempts.length
    ? Math.round((correct / attempts.length) * 100)
    : 0;
  const totalMistakes =
    wrongQuestionIds.detective.length + wrongQuestionIds.builder.length;
  const weakMeta = weakestTense ? getTense(weakestTense.tenseId) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            ผลการเรียนรู้
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            สถิติของฉัน
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sync Status Pill */}
          {syncStatus === "guest" ? (
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/40"
            >
              <HardDrive size={14} className="text-slate-400" />
              <span>Guest Mode · บันทึกในเครื่อง</span>
              <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                ซิงค์คลาวด์ →
              </span>
            </Link>
          ) : syncStatus === "syncing" ? (
            <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-bold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Loader2 size={14} className="animate-spin" />
              กำลังซิงค์กับคลาวด์...
            </span>
          ) : syncStatus === "synced" ? (
            <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Cloud size={14} />
              ซิงค์คลาวด์เรียบร้อย
            </span>
          ) : (
            <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 text-xs font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
              <CloudAlert size={14} />
              ซิงค์คลาวด์ขัดข้อง (บันทึกในเครื่องแล้ว)
            </span>
          )}

          {attempts.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 size={15} />
              ล้างประวัติ
            </button>
          )}
        </div>
      </div>

      {syncError && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {syncError}
        </div>
      )}

      {/* Daily Goal Control Card (always accessible so user can set goal even before first attempt) */}
      <section className="surface-card mb-6 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
                dailyGoalProgress.completed
                  ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
              )}
            >
              {dailyGoalProgress.completed ? (
                <CheckCircle2 size={22} />
              ) : (
                <Target size={22} />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  เป้าหมายรายวัน (Daily Goal)
                </h2>
                {dailyGoalProgress.completed && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    ครบเป้าวันนี้แล้ว!
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                วันนี้ฝึกไปแล้ว{" "}
                <strong className="text-slate-900 dark:text-white">
                  {dailyGoalProgress.todayCount} / {dailyGoalProgress.goal} ข้อ
                </strong>{" "}
                ({dailyGoalProgress.pct}%)
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/80"
            role="group"
            aria-label="เลือกจำนวนข้อเป้าหมายต่อวัน"
          >
            {DAILY_GOAL_OPTIONS.map((goal) => {
              const active = dailyGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setDailyGoal(goal)}
                  aria-pressed={active}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg px-3 text-xs font-extrabold transition",
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700",
                  )}
                >
                  {goal} ข้อ
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              dailyGoalProgress.completed
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-indigo-500 to-teal-500",
            )}
            style={{ width: `${dailyGoalProgress.pct}%` }}
          />
        </div>
      </section>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="surface-card h-32 animate-pulse" />
          ))}
        </div>
      ) : attempts.length === 0 ? (
        <div className="surface-card flex flex-col items-center p-10 text-center sm:p-14">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Sparkles size={30} />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            ยังไม่มีประวัติการฝึก
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
            เริ่มทำแบบฝึกหัดเพียง 1 ข้อ ระบบจะบันทึกความแม่นยำ สถิติราย Tense
            และ Daily Streak ให้คุณอัตโนมัติ
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/detective"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <Search size={16} />
              เริ่มโหมดนักสืบ V2/V3
            </Link>
            <Link
              href="/builder"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Blocks size={16} />
              เริ่มเรียงประโยค
            </Link>
            <Link
              href="/guide"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <BookOpen size={16} />
              อ่านสรุปสูตรก่อน
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card p-5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                ความแม่นยำรวม
              </span>
              <strong className="mt-2 block font-display text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {accuracy}%
              </strong>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
            </div>

            <div className="surface-card p-5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                ข้อที่ทำแล้ว
              </span>
              <strong className="mt-2 block font-display text-4xl font-extrabold text-slate-900 dark:text-white">
                {attempts.length}
              </strong>
              <small className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                ตอบถูก {correct} ข้อ · วันนี้ {streak.todayCount} ข้อ
              </small>
            </div>

            <div className="surface-card p-5">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                <Flame size={14} className="fill-amber-500 text-amber-500" />
                Daily Streak
              </span>
              <strong className="mt-2 block font-display text-4xl font-extrabold text-amber-500">
                {streak.current}{" "}
                <span className="text-lg font-bold text-slate-400">วัน</span>
              </strong>
              <small className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                สถิติสูงสุด {streak.longest} วัน
              </small>
            </div>

            <div className="surface-card p-5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                โหมดที่ฝึก
              </span>
              <strong className="mt-2 block font-display text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {new Set(attempts.map((item) => item.mode)).size}
                <span className="text-lg font-bold text-slate-400"> / 2</span>
              </strong>
              <small className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                รอทบทวน {totalMistakes} ข้อ
              </small>
            </div>
          </section>

          {/* Contextual Action Banners: Mistakes + Recommended Focus */}
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {totalMistakes > 0 && (
              <section className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:flex-row sm:items-center dark:border-amber-500/30 dark:bg-amber-500/10">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    <RotateCcw size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      มีข้อที่ควรทบทวน {totalMistakes} ข้อ
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      นักสืบ {wrongQuestionIds.detective.length} ข้อ · เรียงประโยค{" "}
                      {wrongQuestionIds.builder.length} ข้อ
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {wrongQuestionIds.detective.length > 0 && (
                    <Link
                      href="/detective?mode=mistakes"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 text-xs font-bold text-white transition hover:bg-amber-600"
                    >
                      <Search size={13} />
                      นักสืบ ({wrongQuestionIds.detective.length})
                    </Link>
                  )}
                  {wrongQuestionIds.builder.length > 0 && (
                    <Link
                      href="/builder?mode=mistakes"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                    >
                      <Blocks size={13} />
                      เรียงประโยค ({wrongQuestionIds.builder.length})
                    </Link>
                  )}
                </div>
              </section>
            )}

            {weakMeta && weakestTense && (
              <section
                className={cn(
                  "flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center dark:border-indigo-500/30 dark:bg-indigo-500/10",
                  totalMistakes === 0 && "lg:col-span-2",
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    <Target size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {weakestTense.count === 0
                        ? `ลองฝึก Tense ถัดไป: ${weakMeta.name}`
                        : `แนะนำให้เน้นต่อ: ${weakMeta.name}`}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {weakestTense.count === 0
                        ? `ยังไม่เคยฝึก ${weakMeta.thaiName} — ลองเริ่มจากโหมดนักสืบหรือเรียงประโยค`
                        : `ความแม่นยำปัจจุบัน ${weakestTense.accuracy}% (ฝึกแล้ว ${weakestTense.count} ข้อ)`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/detective?tense=${weakMeta.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                  >
                    <Search size={13} />
                    ฝึกนักสืบ
                  </Link>
                  <Link
                    href={`/builder?tense=${weakMeta.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-300"
                  >
                    <Blocks size={13} />
                    เรียงประโยค
                  </Link>
                </div>
              </section>
            )}
          </div>

          {/* Per-Tense Accuracy grouped by Time Group */}
          <section className="surface-card mt-6 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                ความแม่นยำแยกตาม Tense (12 Tenses + Passive)
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                กดไอคอนเพื่อฝึกเฉพาะ Tense นั้น
              </span>
            </div>

            <div className="space-y-6">
              {tenseTimeGroups.map((group) => {
                const groupTenses = getTensesByTimeGroup(group);
                return (
                  <div key={group}>
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                          timeGroupMeta[group].badgeClass,
                        )}
                      >
                        {timeGroupMeta[group].label}
                      </span>
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                        {timeGroupMeta[group].thaiLabel}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 px-3.5 dark:divide-slate-800 dark:border-slate-800">
                      {groupTenses.map((tense) => {
                        const items = attempts.filter(
                          (item) => item.tenseId === tense.id,
                        );
                        const rate = items.length
                          ? Math.round(
                              (items.filter((item) => item.isCorrect).length /
                                items.length) *
                                100,
                            )
                          : 0;
                        const barColor =
                          rate >= 80
                            ? "bg-emerald-500"
                            : rate >= 50
                              ? "bg-amber-500"
                              : "bg-rose-500";

                        return (
                          <div
                            key={tense.id}
                            className="grid grid-cols-[1fr_auto] items-center gap-3 py-3 sm:grid-cols-[240px_1fr_56px_auto]"
                          >
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white">
                                {tense.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {tense.thaiName} · {items.length} ข้อ
                              </div>
                            </div>

                            <div className="col-span-2 order-3 h-2 overflow-hidden rounded-full bg-slate-100 sm:col-span-1 sm:order-none dark:bg-slate-800">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all",
                                  items.length > 0 ? barColor : "bg-transparent",
                                )}
                                style={{ width: `${items.length ? rate : 0}%` }}
                              />
                            </div>

                            <div className="text-right text-sm font-extrabold text-slate-700 dark:text-slate-200">
                              {items.length ? `${rate}%` : "-"}
                            </div>

                            <div className="col-span-2 order-4 flex gap-1.5 sm:col-span-1 sm:order-none">
                              <Link
                                href={`/detective?tense=${tense.id}`}
                                title={`ฝึกนักสืบ ${tense.name}`}
                                aria-label={`ฝึกนักสืบ ${tense.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-amber-600 transition hover:border-amber-300 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-amber-500/15"
                              >
                                <Search size={14} />
                              </Link>
                              <Link
                                href={`/builder?tense=${tense.id}`}
                                title={`ฝึกเรียงประโยค ${tense.name}`}
                                aria-label={`ฝึกเรียงประโยค ${tense.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
                              >
                                <Blocks size={14} />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        danger
        title="ล้างประวัติการฝึกทั้งหมด?"
        description="ข้อมูลคะแนน สถิติราย Tense และ Daily Streak จะถูกลบออกถาวร (รวมถึงข้อมูลและ Streak บนคลาวด์หากคุณเข้าสู่ระบบไว้)"
        confirmLabel="ยืนยันการล้างประวัติ"
        cancelLabel="ยกเลิก"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setConfirmOpen(false);
          await clearProgress();
        }}
      />
    </div>
  );
}
