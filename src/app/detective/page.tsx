"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DetectiveSession } from "@/components/DetectiveSession";

function DetectiveContent() {
  const params = useSearchParams();
  const tense = params.get("tense") || undefined;
  const mode = params.get("mode") === "mistakes" ? "mistakes" : "all";

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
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
        <div className="mx-auto max-w-xl px-4 py-12">
          <div className="surface-card h-80 animate-pulse" />
        </div>
      }
    >
      <DetectiveContent />
    </Suspense>
  );
}
