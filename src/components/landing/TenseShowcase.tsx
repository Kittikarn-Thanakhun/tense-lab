"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Blocks, BookOpen, Search } from "lucide-react";
import { tenseTimeGroups, tenses, timeGroupMeta } from "@/data/tenses";
import { TenseTimeGroup } from "@/types/grammar";
import { FormulaBadge } from "@/components/FormulaBadge";
import { SpeakButton } from "@/components/SpeakButton";
import { cn } from "@/lib/utils";

type ShowcaseTab = TenseTimeGroup | "All";

export function TenseShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("Present");

  const visibleTenses =
    activeTab === "All"
      ? tenses
      : tenses.filter((t) => t.timeGroup === activeTab);

  const tabs: { id: ShowcaseTab; label: string }[] = [
    ...tenseTimeGroups.map((group) => ({
      id: group as ShowcaseTab,
      label: `${timeGroupMeta[group].label} (${tenses.filter((t) => t.timeGroup === group).length})`,
    })),
    { id: "All", label: `ทั้งหมด (${tenses.length})` },
  ];

  return (
    <section className="mt-12 sm:mt-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            <BookOpen size={13} />
            Curriculum · 12 Tenses + Passive
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            ครบ 12 Tenses มาตรฐาน (+ Passive เสริม) พร้อมสูตรสี
          </h2>
        </div>

        <Link
          href="/guide"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          เปิดคู่มือสรุปสูตรฉบับเต็ม
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Time Group Filter */}
      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "h-9 cursor-pointer rounded-xl border px-3.5 text-xs font-bold transition",
                active
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/40",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Cards */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {visibleTenses.map((tense) => (
          <article key={tense.id} className="interactive-card flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {tense.name}
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {tense.thaiName}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                  timeGroupMeta[tense.timeGroup].badgeClass,
                )}
              >
                {timeGroupMeta[tense.timeGroup].label}
              </span>
            </div>

            <div className="mt-3.5">
              <FormulaBadge tense={tense} compact />
            </div>

            <div className="surface-subtle mt-3.5 flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                  “{tense.example}”
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {tense.exampleThai}
                </div>
              </div>
              <SpeakButton
                id={`showcase-${tense.id}`}
                text={tense.example}
                showSlow={false}
                size="sm"
              />
            </div>

            <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
              <Link
                href={`/detective?tense=${tense.id}`}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-50 text-xs font-bold text-amber-700 transition hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
              >
                <Search size={12} />
                ฝึกนักสืบ
              </Link>
              <Link
                href={`/builder?tense=${tense.id}`}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
              >
                <Blocks size={12} />
                เรียงประโยค
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
