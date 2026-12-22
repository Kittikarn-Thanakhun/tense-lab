"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Blocks,
  BookOpen,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { tenses } from "@/data/tenses";
import { detectiveQuestions } from "@/data/detectiveQuestions";
import { builderQuestions } from "@/data/builderQuestions";
import { WordChip } from "@/components/WordChip";

const colorLegend = [
  { role: "subject" as const, text: "Subject", desc: "ประธาน" },
  { role: "aux" as const, text: "Auxiliary", desc: "กริยาช่วย" },
  { role: "v1" as const, text: "V1 / V-ing", desc: "ปัจจุบัน / กำลังทำ" },
  { role: "v2" as const, text: "V2", desc: "อดีตจบแล้ว" },
  { role: "v3" as const, text: "V3", desc: "Perfect / Passive" },
  { role: "time" as const, text: "Time / Obj", desc: "คำบอกเวลา" },
];

export default function Home() {
  const { attempts, loading, streak, wrongQuestionIds } = useProgress();
  const correct = attempts.filter((item) => item.isCorrect).length;
  const accuracy = attempts.length
    ? Math.round((correct / attempts.length) * 100)
    : 0;
  const totalMistakes =
    wrongQuestionIds.detective.length + wrongQuestionIds.builder.length;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10 sm:pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-100/90 bg-gradient-to-br from-indigo-50 via-violet-50/70 to-cyan-50/80 p-7 sm:p-11 lg:p-14 dark:border-indigo-500/20 dark:from-indigo-950/70 dark:via-slate-900 dark:to-cyan-950/40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-cyan-300/25 blur-3xl dark:bg-cyan-500/10"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-extrabold text-indigo-600 shadow-sm dark:border-indigo-400/30 dark:bg-slate-900/80 dark:text-indigo-300">
              <Sparkles size={14} />
              English Grammar Lab · 8 Tenses
            </span>

            <h1 className="mt-4 font-display text-4xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] dark:text-white">
              คล่อง Tense
              <br />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-teal-300">
                แม่น V2 vs V3
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              ฝึกแยกความต่างรูปกริยาที่หน้าตาเหมือนกันและเรียงโครงสร้างประโยค
              ด้วยระบบบล็อกสีประจำหน้าที่คำ เห็นภาพชัด จำสูตรได้แม่นขึ้น
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/detective"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                เริ่มฝึกเลย
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/guide"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-5 text-sm font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800"
              >
                <BookOpen size={16} />
                ดูสรุปสูตร 8 Tense
              </Link>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="surface-card rotate-0 p-5 shadow-xl shadow-indigo-900/5 sm:p-6 lg:rotate-1 dark:shadow-black/30">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-extrabold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                Present Perfect
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                has + V3
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <WordChip text="She" role="subject" title="ประธาน" />
              <WordChip text="has" role="aux" title="กริยาช่วย" />
              <WordChip text="eaten" role="v3" title="กริยาช่อง 3" />
              <WordChip text="already" role="time" title="คำบอกเวลา" />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 text-center dark:border-slate-800">
              <div>
                <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {loading ? "-" : `${accuracy}%`}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  ความแม่นยำ
                </div>
              </div>
              <div>
                <div className="inline-flex items-center gap-1 text-xl font-extrabold text-amber-500">
                  <Flame size={16} className="fill-amber-500" />
                  {loading ? "-" : streak.current}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Streak วัน
                </div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {loading ? "-" : attempts.length}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  ข้อที่ฝึกแล้ว
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Modes */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <Link
          href="/detective"
          className="surface-card group flex items-center gap-5 p-6 transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg dark:hover:border-amber-500/40"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 transition group-hover:scale-105 dark:bg-amber-500/20 dark:text-amber-300">
            <Search size={26} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                Mode 01
              </span>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                {detectiveQuestions.length} ข้อ
              </span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              นักสืบ V2 vs V3
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              วิเคราะห์คำใบ้และกริยาช่วยเพื่อระบุ Tense และรูปกริยาที่ถูกต้อง
            </p>
          </div>
          <ArrowRight
            size={20}
            className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-amber-600 dark:group-hover:text-amber-300"
          />
        </Link>

        <Link
          href="/builder"
          className="surface-card group flex items-center gap-5 p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg dark:hover:border-indigo-500/40"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition group-hover:scale-105 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Blocks size={26} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                Mode 02
              </span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {builderQuestions.length} ข้อ
              </span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              เรียงบล็อกโครงสร้าง
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              แตะบล็อกคำที่สุ่มลำดับและลงสีตามหน้าที่จริงเพื่อสร้างประโยคที่ถูก
            </p>
          </div>
          <ArrowRight
            size={20}
            className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-300"
          />
        </Link>
      </section>

      {/* Color Coding Legend Strip */}
      <section className="surface-card mt-6 p-5 sm:p-6">
        <div className="mb-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            ระบบสีประจำหน้าที่คำ (Color Coding)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            จดจำตำแหน่งโครงสร้างได้เร็วขึ้นโดยไม่ต้องท่องจำแบบเดิม
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {colorLegend.map((item) => (
            <div
              key={item.role}
              className="surface-subtle flex flex-col items-center gap-1.5 rounded-xl p-3 text-center"
            >
              <WordChip text={item.text} role={item.role} size="sm" />
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {item.desc}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Shortcuts */}
      <section className="mt-8">
        <h2 className="mb-3 text-base font-extrabold text-slate-900 dark:text-white">
          ทางลัดการฝึก
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/guide"
            className="surface-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/40"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
              <BookOpen size={18} />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                สรุปสูตร Tense
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                ครบ {tenses.length} โครงสร้างหลัก
              </div>
            </div>
          </Link>

          <Link
            href="/detective?tense=present-perfect"
            className="surface-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-teal-300 dark:hover:border-teal-500/40"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
              <Target size={18} />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                เน้น Present Perfect
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                ฝึก have/has + V3
              </div>
            </div>
          </Link>

          <Link
            href={
              totalMistakes > 0
                ? wrongQuestionIds.detective.length > 0
                  ? "/detective?mode=mistakes"
                  : "/builder?mode=mistakes"
                : "/progress"
            }
            className="surface-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-amber-300 dark:hover:border-amber-500/40"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
              <RotateCcw size={18} />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                ทบทวนข้อที่ผิด
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {totalMistakes > 0
                  ? `รอทบทวน ${totalMistakes} ข้อ`
                  : "ยังไม่มีข้อที่ตอบผิด"}
              </div>
            </div>
          </Link>

          <Link
            href="/progress"
            className="surface-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 dark:hover:border-emerald-500/40"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
              <BarChart3 size={18} />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                ดูสถิติของฉัน
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                วันนี้ฝึกแล้ว {streak.todayCount} ข้อ
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
