import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  Search,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { STANDARD_12_TENSE_IDS } from "@/data/tenses";
import { detectiveQuestions } from "@/data/detectiveQuestions";
import { builderQuestions } from "@/data/builderQuestions";
import { WordChip } from "@/components/WordChip";
import { DailyProgressBanner } from "@/components/landing/DailyProgressBanner";
import { HeroMiniLab } from "@/components/landing/HeroMiniLab";
import { V2V3CompareSection } from "@/components/landing/V2V3CompareSection";
import { TenseShowcase } from "@/components/landing/TenseShowcase";

const colorLegend = [
  { role: "subject" as const, text: "Subject", desc: "ประธาน" },
  { role: "aux" as const, text: "Auxiliary", desc: "กริยาช่วย" },
  { role: "v1" as const, text: "V1 / V-ing", desc: "ปัจจุบัน / กำลังทำ" },
  { role: "v2" as const, text: "V2", desc: "อดีตจบแล้ว" },
  { role: "v3" as const, text: "V3", desc: "Perfect / Passive" },
  { role: "time" as const, text: "Time / Obj", desc: "คำบอกเวลา" },
];

const steps = [
  {
    num: "01",
    title: "เห็นภาพโครงสร้างด้วยสี",
    desc: "แยกประธาน กริยาช่วย V2 และ V3 ด้วยสีประจำหน้าที่ จับแพตเทิร์นได้เร็วกว่าการท่องจำ",
    icon: Layers,
    iconBg:
      "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
  },
  {
    num: "02",
    title: "ฝึกโต้ตอบพร้อมฟังเสียงอ่าน",
    desc: "สลับฝึกทั้งจับผิด V2/V3 และเรียงบล็อกประโยค พร้อมฟังสำเนียงภาษาอังกฤษความเร็วปกติและช้า",
    icon: Volume2,
    iconBg: "bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300",
  },
  {
    num: "03",
    title: "เก็บเป้าวันละ 10 ข้อ & ทบทวนจุดพลาด",
    desc: "ระบบเก็บข้อที่ตอบผิดให้อัตโนมัติ พร้อมคำนวณ Daily Streak และแนะนำ Tense ที่ควรเน้นต่อ",
    icon: Flame,
    iconBg:
      "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
  },
];

export default function Home() {
  const totalQuestions = detectiveQuestions.length + builderQuestions.length;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6 sm:pt-8">
      {/* Returning User Daily Goal Strip */}
      <DailyProgressBanner />

      {/* Hero Section */}
      <section className="bg-hero-mesh relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-white p-6 shadow-sm sm:p-10 lg:p-12 dark:border-indigo-500/25 dark:bg-slate-900">
        <div
          aria-hidden="true"
          className="bg-dot-grid pointer-events-none absolute inset-0 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-teal-300/25 blur-3xl dark:bg-teal-500/15"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_0.95fr] lg:gap-10">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-white/90 px-3 py-1.5 text-[11px] font-extrabold whitespace-nowrap text-indigo-700 shadow-sm sm:gap-2 sm:px-3.5 sm:text-xs dark:border-indigo-400/30 dark:bg-slate-900/90 dark:text-indigo-300">
              <Sparkles size={13} className="shrink-0 text-indigo-500" />
              Interactive Grammar Lab · {STANDARD_12_TENSE_IDS.length} Tenses + Passive
            </div>

            <h1 className="mt-5 font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] dark:text-white">
              คล่องทุก Tense
              <br />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-teal-300">
                แยก V2 vs V3 ขาดในพริบตา
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              เปลี่ยนไวยากรณ์ที่ชวนงงให้กลายเป็นบล็อกสีที่มองเห็นภาพชัด
              ฝึกวิเคราะห์รูปกริยา เรียงโครงสร้างประโยค พร้อมฟังเสียงอ่านภาษาอังกฤษ
              เริ่มฝึกได้ทันทีโดยไม่ต้องสมัครสมาชิก
            </p>

            {/* Primary CTAs */}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/detective"
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-indigo-600 px-6 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                เริ่มฝึกนักสืบ V2/V3
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/builder"
                className="inline-flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 px-5 text-sm font-extrabold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800"
              >
                <Blocks size={16} />
                ลองเรียงประโยค
              </Link>
            </div>

            {/* Feature Trust Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  size={14}
                  className="text-emerald-500 dark:text-emerald-400"
                />
                {totalQuestions} โจทย์ · 3 ระดับความยาก
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  size={14}
                  className="text-emerald-500 dark:text-emerald-400"
                />
                เสียงอ่านปกติ 1.0x / ช้า 0.75x
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  size={14}
                  className="text-emerald-500 dark:text-emerald-400"
                />
                ฟรี · Guest Mode ไม่ต้องสมัคร
              </span>
            </div>
          </div>

          {/* Interactive Live Mini-Challenge */}
          <HeroMiniLab />
        </div>
      </section>

      {/* Interactive V2 vs V3 Comparison */}
      <V2V3CompareSection />

      {/* Main Practice Modes (Bento Showcase) */}
      <section className="mt-12 sm:mt-16">
        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            <Target size={13} />2 โหมดฝึกหลัก
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            ฝึกครบทั้ง “แยกให้ออก” และ “แต่งให้ถูก”
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Mode 01 Card */}
          <Link
            href="/detective"
            className="interactive-card group flex flex-col justify-between p-6 hover:border-amber-300 dark:hover:border-amber-500/40"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 transition group-hover:scale-105 dark:bg-amber-500/20 dark:text-amber-300">
                  <Search size={24} />
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  Mode 01 · {detectiveQuestions.length} ข้อ
                </span>
              </div>

              <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                นักสืบ V2 vs V3
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                จับเบาะแสจากกริยาช่วยและคำบอกเวลา เพื่อฟันธงว่าเป็น Tense ไหน
                และกริยาที่ไฮไลต์คือ V1, V2, V3 หรือ V-ing
              </p>

              {/* Visual Mini Preview */}
              <div className="surface-subtle mt-4 rounded-2xl p-3.5 text-center text-sm font-extrabold text-slate-800 dark:text-slate-100">
                He{" "}
                <span className="rounded-md bg-violet-200/90 px-1.5 py-0.5 text-violet-900 dark:bg-violet-500/30 dark:text-violet-200">
                  has
                </span>{" "}
                <span className="rounded-md bg-amber-200/90 px-1.5 py-0.5 text-amber-950 dark:bg-amber-500/30 dark:text-amber-200">
                  cooked
                </span>{" "}
                dinner{" "}
                <span className="rounded-md bg-violet-200/90 px-1.5 py-0.5 text-violet-900 dark:bg-violet-500/30 dark:text-violet-200">
                  already
                </span>
                .
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-extrabold text-amber-700 dark:border-slate-800 dark:text-amber-300">
              <span>เลือก 12 Tense + ระดับง่าย/กลาง/ยาก + เสียงอ่าน</span>
              <span className="inline-flex items-center gap-1 transition group-hover:translate-x-1">
                เริ่มฝึก <ArrowRight size={15} />
              </span>
            </div>
          </Link>

          {/* Mode 02 Card */}
          <Link
            href="/builder"
            className="interactive-card group flex flex-col justify-between p-6 hover:border-indigo-300 dark:hover:border-indigo-500/40"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition group-hover:scale-105 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <Blocks size={24} />
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  Mode 02 · {builderQuestions.length} ข้อ
                </span>
              </div>

              <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                เรียงบล็อกโครงสร้าง
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                ฝึกประกอบประโยคภาษาอังกฤษจากโจทย์ภาษาไทย
                ด้วยการแตะบล็อกคำที่สุ่มลำดับและลงสีตามหน้าที่จริง พร้อมคำหลอกฝึกความแม่น
              </p>

              {/* Visual Mini Preview */}
              <div className="surface-subtle mt-4 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl p-3">
                <WordChip text="She" role="subject" size="sm" />
                <WordChip text="has" role="aux" size="sm" />
                <WordChip text="eaten" role="v3" size="sm" />
                <WordChip text="already" role="time" size="sm" />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-extrabold text-indigo-700 dark:border-slate-800 dark:text-indigo-300">
              <span>โหมดยากซ่อนชื่อ Tense & สีบล็อก + ฟังเสียงเฉลย</span>
              <span className="inline-flex items-center gap-1 transition group-hover:translate-x-1">
                เริ่มฝึก <ArrowRight size={15} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 3-Step Learning Loop + Color Coding System */}
      <section className="mt-12 sm:mt-16">
        <div className="surface-card p-6 sm:p-8">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
              How TenseLab Works
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              วิธีฝึกให้จำสูตรได้แม่นในวันละ 5 นาที
            </h2>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="surface-subtle rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${step.iconBg}`}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="font-display text-xs font-black tracking-wider text-slate-400 dark:text-slate-500">
                      STEP {step.num}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Color Coding Legend */}
          <div className="mt-6 border-t border-slate-200/80 pt-6 dark:border-slate-800">
            <div className="mb-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                รหัสสีประจำหน้าที่คำ (Color Coding System)
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ใช้สีเดียวกันทั้งในคู่มือ โหมดนักสืบ และโหมดเรียงประโยค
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
          </div>
        </div>
      </section>

      {/* 8-Tense Curriculum Showcase */}
      <TenseShowcase />

      {/* Bottom CTA Banner */}
      <section className="mt-14 sm:mt-18">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-600 p-7 text-white shadow-xl shadow-indigo-900/15 sm:p-10 dark:shadow-black/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-60 w-60 rounded-full bg-teal-300/20 blur-3xl"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold backdrop-blur-sm">
                <Sparkles size={13} />
                พร้อมฝึกได้เลยตอนนี้
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                เริ่มเก็บวันละ 10 ข้อ แล้วเรื่อง V2 vs V3 จะไม่สับสนอีกต่อไป
              </h2>
              <p className="mt-2 text-sm text-indigo-100">
                ทดลองฝึกฟรีได้ทันทีใน Guest Mode หรือเข้าสู่ระบบเพื่อซิงค์สถิติและ
                Daily Streak ข้ามทุกอุปกรณ์
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/detective"
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-indigo-700 shadow-md transition hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                เริ่มฝึกฟรีทันที
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/guide"
                className="inline-flex h-12 items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 text-sm font-extrabold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <BookOpen size={16} />
                อ่านสรุปสูตรก่อน
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
