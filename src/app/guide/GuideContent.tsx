"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Blocks, Lightbulb, Search } from "lucide-react";
import {
  roleMeta,
  tenseTimeGroups,
  tenses,
  timeGroupMeta,
} from "@/data/tenses";
import { TenseTimeGroup, WordRole } from "@/types/grammar";
import { FormulaBadge } from "@/components/FormulaBadge";
import { SpeakButton } from "@/components/SpeakButton";
import { WordChip } from "@/components/WordChip";
import { cn } from "@/lib/utils";

const legendRoles: WordRole[] = [
  "subject",
  "aux",
  "v1",
  "ving",
  "v2",
  "v3",
  "object",
  "time",
  "prep",
];

type GuideFilter = "All" | "Standard12" | TenseTimeGroup;

export function GuideContent() {
  const [filter, setFilter] = useState<GuideFilter>("Standard12");

  const visibleTenses =
    filter === "All"
      ? tenses
      : filter === "Standard12"
        ? tenses.filter((item) => item.timeGroup !== "Passive")
        : tenses.filter((item) => item.timeGroup === filter);

  const tabs: { id: GuideFilter; label: string }[] = [
    { id: "Standard12", label: "12 Tenses หลัก (12)" },
    { id: "All", label: `ทั้งหมด (+Passive) (${tenses.length})` },
    ...tenseTimeGroups.map((group) => ({
      id: group as GuideFilter,
      label: `${timeGroupMeta[group].label} (${tenses.filter((t) => t.timeGroup === group).length})`,
    })),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
      <div className="mb-6">
        <span className="text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
          Grammar Reference · 12 Tenses + Passive
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          สรุปสูตรโครงสร้าง 12 Tense
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          ครบทั้ง Present, Past, Future (12 Tenses มาตรฐาน) พร้อม Passive Voice
          อีก 2 รูปเสริม กดฟังเสียงอ่านประโยคตัวอย่างและกดลัดเข้าฝึกเฉพาะ Tense
          ที่ยังไม่แม่นได้ทันที
        </p>
      </div>

      {/* Color Role Guide */}
      <section className="surface-card mb-6 p-4 sm:p-5">
        <div className="mb-2.5 text-xs font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          ความหมายของสีแต่ละบล็อกคำ
        </div>
        <div className="flex flex-wrap gap-2">
          {legendRoles.map((role) => (
            <div
              key={role}
              className="surface-subtle inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs"
            >
              <WordChip text={roleMeta[role].shortLabel} role={role} size="sm" />
              <span className="hidden text-slate-600 sm:inline dark:text-slate-300">
                {roleMeta[role].description}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Time Group Filter Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "h-9 cursor-pointer rounded-xl border px-3.5 text-xs font-bold transition",
                active
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/40",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tense Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {visibleTenses.map((tense) => (
          <article
            key={tense.id}
            className="surface-card flex flex-col p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  {tense.name}
                </h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {tense.thaiName}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-extrabold",
                    timeGroupMeta[tense.timeGroup].badgeClass,
                  )}
                >
                  {timeGroupMeta[tense.timeGroup].label}
                </span>
                {tense.category !== "Passive" && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tense.category}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4">
              <FormulaBadge tense={tense} />
            </div>

            <p className="mt-4 text-sm leading-relaxed font-medium text-slate-700 dark:text-slate-200">
              {tense.shortRule}
            </p>

            <div className="surface-subtle mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5">
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  “{tense.example}”
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {tense.exampleThai}
                </div>
              </div>
              <SpeakButton
                id={`guide-${tense.id}`}
                text={tense.example}
                size="sm"
              />
            </div>

            <div className="mt-3 space-y-2 text-xs leading-relaxed">
              <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                <Lightbulb
                  size={14}
                  className="mt-0.5 shrink-0 text-amber-500"
                />
                <span>{tense.usageTip}</span>
              </div>
              <div className="flex items-start gap-2 text-rose-600 dark:text-rose-300">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{tense.commonMistake}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {tense.signalWords.map((word) => (
                <span
                  key={word}
                  className="rounded-lg bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
                >
                  {word}
                </span>
              ))}
            </div>

            <div className="mt-5 flex gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Link
                href={`/detective?tense=${tense.id}`}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-50 text-xs font-bold text-amber-700 transition hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
              >
                <Search size={13} />
                ฝึกนักสืบ
              </Link>
              <Link
                href={`/builder?tense=${tense.id}`}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
              >
                <Blocks size={13} />
                ฝึกเรียงประโยค
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
