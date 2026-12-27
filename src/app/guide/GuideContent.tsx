"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ChevronDown, Lightbulb } from "lucide-react";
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

type GuideFilter = TenseTimeGroup | "All";

export function GuideContent() {
  const [filter, setFilter] = useState<GuideFilter>("Present");
  const [showLegend, setShowLegend] = useState(false);

  const visibleTenses =
    filter === "All"
      ? tenses
      : tenses.filter((item) => item.timeGroup === filter);

  const tabs: { id: GuideFilter; label: string }[] = [
    ...tenseTimeGroups.map((group) => ({
      id: group as GuideFilter,
      label: timeGroupMeta[group].label,
    })),
    { id: "All", label: `ทั้งหมด (${tenses.length})` },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          สรุปสูตร 12 Tenses
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          โครงสร้างสี ตัวอย่างพร้อมเสียงอ่าน และคำบอกเวลาแยกตามหมวดเวลา (รวม Passive Voice)
        </p>
      </div>

      {/* Filter Bar + Collapsible Color Legend Toggle */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80"
          role="tablist"
          aria-label="กรองตามหมวดเวลา"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "h-8 cursor-pointer rounded-lg px-3 text-xs font-bold transition",
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-expanded={showLegend}
          onClick={() => setShowLegend((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <span>ความหมายของสี</span>
          <ChevronDown
            size={14}
            className={cn(
              "transition-transform duration-200",
              showLegend && "rotate-180",
            )}
          />
        </button>
      </div>

      {/* Collapsible Color Role Guide */}
      {showLegend && (
        <section className="surface-card animate-fade-in-up mb-5 p-4">
          <div className="flex flex-wrap gap-2">
            {legendRoles.map((role) => (
              <div
                key={role}
                className="inline-flex items-center gap-1.5 text-xs"
              >
                <WordChip
                  text={roleMeta[role].shortLabel}
                  role={role}
                  size="sm"
                />
                <span className="text-slate-500 dark:text-slate-400">
                  {roleMeta[role].description}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tense Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {visibleTenses.map((tense) => (
          <article
            key={tense.id}
            className="surface-card flex flex-col p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {tense.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tense.thaiName}
                </p>
              </div>
              {filter === "All" && (
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                  {timeGroupMeta[tense.timeGroup].label}
                </span>
              )}
            </div>

            <div className="mt-3.5">
              <FormulaBadge tense={tense} compact />
            </div>

            <p className="mt-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {tense.shortRule}
            </p>

            {/* Example Box */}
            <div className="surface-subtle mt-3 flex items-center justify-between gap-3 rounded-xl px-3.5 py-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  “{tense.example}”
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {tense.exampleThai}
                </div>
              </div>
              <SpeakButton
                id={`guide-${tense.id}`}
                text={tense.example}
                showSlow={false}
                size="sm"
              />
            </div>

            {/* Concise Notes */}
            <div className="mt-3.5 space-y-1.5 text-xs leading-relaxed">
              <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                <Lightbulb
                  size={13}
                  className="mt-0.5 shrink-0 text-amber-500"
                />
                <span>{tense.usageTip}</span>
              </div>
              <div className="flex items-start gap-2 text-rose-600/90 dark:text-rose-300/90">
                <AlertCircle size={13} className="mt-0.5 shrink-0" />
                <span>{tense.commonMistake}</span>
              </div>
            </div>

            {/* Signal Words as Clean Inline Text */}
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                คำบอกเวลา:{" "}
              </span>
              {tense.signalWords.join(", ")}
            </p>

            {/* Clean Inline Practice Links */}
            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
              <span className="text-slate-400 dark:text-slate-500">
                ฝึก Tense นี้
              </span>
              <div className="flex items-center gap-3 font-bold">
                <Link
                  href={`/detective?tense=${tense.id}`}
                  className="text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  นักสืบ
                </Link>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <Link
                  href={`/builder?tense=${tense.id}`}
                  className="text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  เรียงประโยค →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
