"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
        <AlertTriangle size={28} />
      </div>
      <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
        เกิดข้อผิดพลาดบางอย่าง
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        ระบบไม่สามารถโหลดหน้านี้ได้ในขณะนี้ ลองกดโหลดใหม่อีกครั้งหรือกลับไปหน้าหลัก
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          <RotateCcw size={15} />
          ลองใหม่อีกครั้ง
        </button>
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Home size={15} />
          กลับหน้าหลัก
        </Link>
      </div>
    </div>
  );
}
