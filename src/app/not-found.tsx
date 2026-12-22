import Link from "next/link";
import { BookOpen, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <span className="font-display text-7xl font-black tracking-tight text-indigo-600/20 dark:text-indigo-400/20">
        404
      </span>
      <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
        ไม่พบหน้าที่คุณต้องการ
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        ลิงก์อาจถูกย้ายหรือพิมพ์ไม่ถูกต้อง เลือกกลับไปยังหน้าที่ต้องการด้านล่างได้เลย
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          <Home size={15} />
          หน้าหลัก
        </Link>
        <Link
          href="/detective"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Search size={15} />
          นักสืบ V2/V3
        </Link>
        <Link
          href="/guide"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <BookOpen size={15} />
          สรุปสูตร
        </Link>
      </div>
    </div>
  );
}
