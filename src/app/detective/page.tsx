"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DetectiveSession } from "@/components/DetectiveSession";

function DetectiveContent() {
  const params = useSearchParams();
  const tense = params.get("tense") || undefined;
  const mode = params.get("mode") === "mistakes" ? "mistakes" : "all";

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
      <div className="mx-auto mb-6 max-w-4xl">
        <span className="text-xs font-extrabold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
          โหมดฝึก 01 · 12 Tenses + Passive
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          นักสืบ V2 vs V3
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          เลือกระดับความยากและชุด Tense ที่ต้องการ แล้ววิเคราะห์กริยาช่วยกับคำบอกเวลาเพื่อระบุ Tense และรูปกริยาที่ถูกต้อง
        </p>
      </div>
      <DetectiveSession
        key={`${tense ?? "all"}-${mode}`}
        tenseFilter={tense}
        initialMode={mode}
      />
    </div>
  );
}

export default function DetectivePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12">
          <div className="surface-card h-80 animate-pulse" />
        </div>
      }
    >
      <DetectiveContent />
    </Suspense>
  );
}
