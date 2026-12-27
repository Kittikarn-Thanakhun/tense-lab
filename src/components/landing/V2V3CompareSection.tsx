"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { WordChip } from "@/components/WordChip";
import { SpeakButton } from "@/components/SpeakButton";
import { WordRole } from "@/types/grammar";
import { cn } from "@/lib/utils";

interface CompareCase {
  label: string;
  tag: string;
  accent: "amber" | "emerald" | "violet";
  sentence: string;
  thai: string;
  tip: string;
  chips: { text: string; role: WordRole; title: string }[];
}

interface VerbCompareGroup {
  verb: string;
  thai: string;
  forms: string;
  cases: CompareCase[];
}

const VERB_GROUPS: VerbCompareGroup[] = [
  {
    verb: "cooked",
    thai: "ทำอาหาร",
    forms: "cook · cooked · cooked",
    cases: [
      {
        label: "Past Simple",
        tag: "V2 · ไม่มีกริยาช่วย",
        accent: "amber",
        sentence: "She cooked dinner yesterday.",
        thai: "เธอทำอาหารเย็นเมื่อวานนี้",
        tip: "อยู่หลังประธานทันที + มีคำบอกเวลาอดีต (yesterday)",
        chips: [
          { text: "She", role: "subject", title: "ประธาน" },
          { text: "cooked", role: "v2", title: "V2" },
          { text: "dinner", role: "object", title: "กรรม" },
          { text: "yesterday", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Present Perfect",
        tag: "has + V3",
        accent: "emerald",
        sentence: "She has cooked dinner already.",
        thai: "เธอทำอาหารเย็นเสร็จเรียบร้อยแล้ว",
        tip: "เห็นกริยาช่วย have / has นำหน้า → cooked ต้องเป็น V3",
        chips: [
          { text: "She", role: "subject", title: "ประธาน" },
          { text: "has", role: "aux", title: "กริยาช่วย" },
          { text: "cooked", role: "v3", title: "V3" },
          { text: "dinner", role: "object", title: "กรรม" },
          { text: "already", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Past Simple Passive",
        tag: "was + V3",
        accent: "violet",
        sentence: "Dinner was cooked by Mia.",
        thai: "อาหารเย็นถูกทำโดยมีอา",
        tip: "ประธานถูกกระทำ มี was นำหน้า → cooked เป็น V3 (Passive)",
        chips: [
          { text: "Dinner", role: "subject", title: "ประธาน (ถูกกระทำ)" },
          { text: "was", role: "aux", title: "กริยาช่วย V.to be" },
          { text: "cooked", role: "v3", title: "V3" },
          { text: "by", role: "prep", title: "คำเชื่อม" },
          { text: "Mia", role: "object", title: "ผู้กระทำ" },
        ],
      },
    ],
  },
  {
    verb: "made",
    thai: "ทำ / สร้าง",
    forms: "make · made · made",
    cases: [
      {
        label: "Past Simple",
        tag: "V2 · ไม่มีกริยาช่วย",
        accent: "amber",
        sentence: "He made a cake last night.",
        thai: "เขาทำเค้กเมื่อคืนนี้",
        tip: "ทำเองและจบไปแล้วเมื่อคืน ไม่มีกริยาช่วย → V2",
        chips: [
          { text: "He", role: "subject", title: "ประธาน" },
          { text: "made", role: "v2", title: "V2" },
          { text: "a cake", role: "object", title: "กรรม" },
          { text: "last night", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Present Perfect",
        tag: "have + V3",
        accent: "emerald",
        sentence: "We have made a plan.",
        thai: "พวกเราได้วางแผนไว้แล้ว",
        tip: "มี have นำหน้า → made เป็น V3 แสดงผลที่ต่อเนื่องถึงตอนนี้",
        chips: [
          { text: "We", role: "subject", title: "ประธาน" },
          { text: "have", role: "aux", title: "กริยาช่วย" },
          { text: "made", role: "v3", title: "V3" },
          { text: "a plan", role: "object", title: "กรรม" },
        ],
      },
      {
        label: "Present Simple Passive",
        tag: "is + V3",
        accent: "violet",
        sentence: "The cake is made every day.",
        thai: "เค้กถูกทำใหม่ทุกวัน",
        tip: "มี is นำหน้า + every day → โครงสร้างถูกกระทำในปัจจุบัน (V3)",
        chips: [
          { text: "The cake", role: "subject", title: "ประธาน (ถูกกระทำ)" },
          { text: "is", role: "aux", title: "กริยาช่วย V.to be" },
          { text: "made", role: "v3", title: "V3" },
          { text: "every day", role: "time", title: "คำบอกเวลา" },
        ],
      },
    ],
  },
  {
    verb: "read",
    thai: "อ่าน",
    forms: "read · read · read",
    cases: [
      {
        label: "Past Simple",
        tag: "V2 · ไม่มีกริยาช่วย",
        accent: "amber",
        sentence: "I read that book last week.",
        thai: "ฉันอ่านหนังสือเล่มนั้นเมื่อสัปดาห์ก่อน",
        tip: "รูปสะกดเหมือน V1/V3 แต่ไม่มีกริยาช่วยและมี last week → V2 (ออกเสียง เรด)",
        chips: [
          { text: "I", role: "subject", title: "ประธาน" },
          { text: "read", role: "v2", title: "V2" },
          { text: "that book", role: "object", title: "กรรม" },
          { text: "last week", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Present Perfect",
        tag: "have + V3",
        accent: "emerald",
        sentence: "I have read that book twice.",
        thai: "ฉันเคยอ่านหนังสือเล่มนั้นมาแล้ว 2 ครั้ง",
        tip: "มี have + twice บอกประสบการณ์ → read เป็น V3",
        chips: [
          { text: "I", role: "subject", title: "ประธาน" },
          { text: "have", role: "aux", title: "กริยาช่วย" },
          { text: "read", role: "v3", title: "V3" },
          { text: "that book", role: "object", title: "กรรม" },
          { text: "twice", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Past Simple Passive",
        tag: "was + V3",
        accent: "violet",
        sentence: "The letter was read aloud.",
        thai: "จดหมายถูกอ่านออกเสียงดังๆ",
        tip: "มี was นำหน้า บอกว่าจดหมายถูกอ่าน → read เป็น V3",
        chips: [
          { text: "The letter", role: "subject", title: "ประธาน (ถูกกระทำ)" },
          { text: "was", role: "aux", title: "กริยาช่วย V.to be" },
          { text: "read", role: "v3", title: "V3" },
          { text: "aloud", role: "object", title: "ส่วนขยาย" },
        ],
      },
    ],
  },
  {
    verb: "lost",
    thai: "ทำหาย",
    forms: "lose · lost · lost",
    cases: [
      {
        label: "Past Simple",
        tag: "V2 · ไม่มีกริยาช่วย",
        accent: "amber",
        sentence: "Tom lost his keys yesterday.",
        thai: "ทอมทำกุญแจหายเมื่อวานนี้",
        tip: "เล่าเหตุการณ์ในอดีตที่จบแล้ว ไม่มีกริยาช่วย → V2",
        chips: [
          { text: "Tom", role: "subject", title: "ประธาน" },
          { text: "lost", role: "v2", title: "V2" },
          { text: "his keys", role: "object", title: "กรรม" },
          { text: "yesterday", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Present Perfect",
        tag: "has + V3",
        accent: "emerald",
        sentence: "Tom has lost his keys.",
        thai: "ทอมทำกุญแจหาย (ตอนนี้ก็ยังหาไม่เจอ)",
        tip: "มี has นำหน้า ส่งผลมาถึงปัจจุบัน → lost เป็น V3",
        chips: [
          { text: "Tom", role: "subject", title: "ประธาน" },
          { text: "has", role: "aux", title: "กริยาช่วย" },
          { text: "lost", role: "v3", title: "V3" },
          { text: "his keys", role: "object", title: "กรรม" },
        ],
      },
      {
        label: "Past Simple Passive",
        tag: "were + V3",
        accent: "violet",
        sentence: "The keys were lost in the park.",
        thai: "กุญแจหายไปในสวนสาธารณะ",
        tip: "มี were นำหน้า บอกสภาพของกุญแจ → lost เป็น V3",
        chips: [
          { text: "The keys", role: "subject", title: "ประธาน (ถูกกระทำ)" },
          { text: "were", role: "aux", title: "กริยาช่วย V.to be" },
          { text: "lost", role: "v3", title: "V3" },
          { text: "in the park", role: "time", title: "สถานที่" },
        ],
      },
    ],
  },
];

const ACCENT_STYLES = {
  amber: {
    border: "border-amber-200/90 dark:border-amber-500/30",
    badge:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    bar: "bg-amber-400",
  },
  emerald: {
    border: "border-emerald-200/90 dark:border-emerald-500/30",
    badge:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    bar: "bg-emerald-500",
  },
  violet: {
    border: "border-violet-200/90 dark:border-violet-500/30",
    badge:
      "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
    bar: "bg-violet-500",
  },
};

export function V2V3CompareSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const group = VERB_GROUPS[activeIndex];

  return (
    <section className="mt-12 sm:mt-16">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            <Sparkles size={13} />
            Aha! Moment
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            คำเดียวกันเป๊ะ... แต่ทำไมบางทีเป็น V2 บางทีเป็น V3?
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            ลองกดสลับคำกริยาที่สะกดเหมือนกัน แล้วสังเกต{" "}
            <strong className="text-violet-600 dark:text-violet-400">
              บล็อกกริยาช่วยสีม่วง
            </strong>{" "}
            ด้านหน้าเพื่อแยกความต่างใน 3 วินาที
          </p>
        </div>

        {/* Verb Tabs */}
        <div
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          role="tablist"
          aria-label="เลือกคำกริยาเพื่อเปรียบเทียบ V2 และ V3"
        >
          {VERB_GROUPS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.verb}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "cursor-pointer rounded-xl px-3.5 py-2 text-left transition",
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                )}
              >
                <div className="font-display text-xs font-extrabold">
                  {item.verb}
                </div>
                <div
                  className={cn(
                    "text-[10px]",
                    active
                      ? "text-indigo-100"
                      : "text-slate-400 dark:text-slate-500",
                  )}
                >
                  {item.thai}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <span>รูปกริยา 3 ช่อง:</span>
        <code className="rounded-lg bg-slate-100 px-2.5 py-1 font-display font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          {group.forms}
        </code>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {group.cases.map((item) => {
          const style = ACCENT_STYLES[item.accent];
          return (
            <article
              key={`${group.verb}-${item.label}`}
              className={cn(
                "surface-card animate-fade-in-up relative flex flex-col overflow-hidden p-5",
                style.border,
              )}
            >
              <div
                aria-hidden="true"
                className={cn("absolute inset-x-0 top-0 h-1", style.bar)}
              />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  {item.label}
                </h3>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                    style.badge,
                  )}
                >
                  {item.tag}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
                {item.chips.map((chip, idx) => (
                  <WordChip
                    key={idx}
                    text={chip.text}
                    role={chip.role}
                    title={chip.title}
                    size="sm"
                  />
                ))}
              </div>

              <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
                “{item.thai}”
              </p>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {item.tip}
              </p>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <SpeakButton
                  id={`compare-${group.verb}-${item.label}`}
                  text={item.sentence}
                  size="sm"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
