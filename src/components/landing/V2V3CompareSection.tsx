"use client";

import { useState } from "react";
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
  forms: string;
  cases: CompareCase[];
}

const VERB_GROUPS: VerbCompareGroup[] = [
  {
    verb: "cooked",
    forms: "cook · cooked · cooked",
    cases: [
      {
        label: "Past Simple",
        tag: "V2",
        accent: "amber",
        sentence: "She cooked dinner yesterday.",
        thai: "เธอทำอาหารเย็นเมื่อวานนี้",
        tip: "อยู่หลังประธานทันที ไม่มีกริยาช่วย + yesterday",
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
        tip: "มีกริยาช่วย have / has นำหน้า → cooked ต้องเป็น V3",
        chips: [
          { text: "She", role: "subject", title: "ประธาน" },
          { text: "has", role: "aux", title: "กริยาช่วย" },
          { text: "cooked", role: "v3", title: "V3" },
          { text: "dinner", role: "object", title: "กรรม" },
          { text: "already", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Past Passive",
        tag: "was + V3",
        accent: "violet",
        sentence: "Dinner was cooked by Mia.",
        thai: "อาหารเย็นถูกทำโดยมีอา",
        tip: "ประธานถูกกระทำ มี was นำหน้า → cooked เป็น V3",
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
    forms: "make · made · made",
    cases: [
      {
        label: "Past Simple",
        tag: "V2",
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
        tip: "มี have นำหน้า แสดงผลต่อเนื่องถึงปัจจุบัน → V3",
        chips: [
          { text: "We", role: "subject", title: "ประธาน" },
          { text: "have", role: "aux", title: "กริยาช่วย" },
          { text: "made", role: "v3", title: "V3" },
          { text: "a plan", role: "object", title: "กรรม" },
        ],
      },
      {
        label: "Present Passive",
        tag: "is + V3",
        accent: "violet",
        sentence: "The cake is made every day.",
        thai: "เค้กถูกทำใหม่ทุกวัน",
        tip: "มี is นำหน้า + every day → ถูกกระทำในปัจจุบัน (V3)",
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
    forms: "read · read · read",
    cases: [
      {
        label: "Past Simple",
        tag: "V2",
        accent: "amber",
        sentence: "I read that book last week.",
        thai: "ฉันอ่านหนังสือเล่มนั้นเมื่อสัปดาห์ก่อน",
        tip: "ไม่มีกริยาช่วยและมี last week → V2 (ออกเสียง เรด)",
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
        tip: "มี have + twice บอกประสบการณ์ → V3",
        chips: [
          { text: "I", role: "subject", title: "ประธาน" },
          { text: "have", role: "aux", title: "กริยาช่วย" },
          { text: "read", role: "v3", title: "V3" },
          { text: "that book", role: "object", title: "กรรม" },
          { text: "twice", role: "time", title: "คำบอกเวลา" },
        ],
      },
      {
        label: "Past Passive",
        tag: "was + V3",
        accent: "violet",
        sentence: "The letter was read aloud.",
        thai: "จดหมายถูกอ่านออกเสียงดังๆ",
        tip: "มี was นำหน้า บอกว่าจดหมายถูกอ่าน → V3",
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
    forms: "lose · lost · lost",
    cases: [
      {
        label: "Past Simple",
        tag: "V2",
        accent: "amber",
        sentence: "Tom lost his keys yesterday.",
        thai: "ทอมทำกุญแจหายเมื่อวานนี้",
        tip: "เล่าเหตุการณ์อดีตที่จบแล้ว ไม่มีกริยาช่วย → V2",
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
        tip: "มี has นำหน้า ส่งผลมาถึงปัจจุบัน → V3",
        chips: [
          { text: "Tom", role: "subject", title: "ประธาน" },
          { text: "has", role: "aux", title: "กริยาช่วย" },
          { text: "lost", role: "v3", title: "V3" },
          { text: "his keys", role: "object", title: "กรรม" },
        ],
      },
      {
        label: "Past Passive",
        tag: "were + V3",
        accent: "violet",
        sentence: "The keys were lost in the park.",
        thai: "กุญแจหายไปในสวนสาธารณะ",
        tip: "มี were นำหน้า บอกสภาพของกุญแจ → V3",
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

const BADGE_STYLES = {
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  violet:
    "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};

export function V2V3CompareSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const group = VERB_GROUPS[activeIndex];

  return (
    <section className="mt-16 sm:mt-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            คำเดียวกันเป๊ะ… แต่ต่างกันที่กริยาช่วย
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            สังเกตบล็อกสีม่วงด้านหน้าเพื่อแยก V2 กับ V3 ใน 3 วินาที ({group.forms})
          </p>
        </div>

        {/* Clean Segmented Verb Selector */}
        <div
          className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80"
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
                  "h-8 cursor-pointer rounded-lg px-3 font-display text-xs font-bold transition",
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
                )}
              >
                {item.verb}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {group.cases.map((item) => (
          <article
            key={`${group.verb}-${item.label}`}
            className="surface-card animate-fade-in-up flex flex-col p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                  {item.label}
                </h3>
                <span
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[11px] font-bold",
                    BADGE_STYLES[item.accent],
                  )}
                >
                  {item.tag}
                </span>
              </div>
              <SpeakButton
                id={`compare-${group.verb}-${item.label}`}
                text={item.sentence}
                showSlow={false}
                size="sm"
              />
            </div>

            <div className="surface-subtle mt-3.5 flex flex-wrap gap-1.5 rounded-xl p-3">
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
              {item.thai}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {item.tip}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
