import Link from "next/link";

const legendItems = [
  { role: "subject", label: "ประธาน" },
  { role: "aux", label: "กริยาช่วย" },
  { role: "v1", label: "V1 / V-ing" },
  { role: "v2", label: "V2" },
  { role: "v3", label: "V3" },
  { role: "time", label: "เวลา / ส่วนขยาย" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-black text-white">
              T
            </span>
            <span>
              Tense<span className="text-indigo-600 dark:text-indigo-400">Lab</span>
            </span>
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ฝึกแยก V2 vs V3 และโครงสร้างประโยคภาษาอังกฤษด้วยระบบสีที่เข้าใจง่าย
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1">
            {legendItems.map((item) => (
              <span
                key={item.role}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                <span className={`h-2 w-2 rounded-full dot-${item.role}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <nav
            aria-label="ลิงก์ส่วนท้าย"
            className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            <Link href="/detective" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              นักสืบ V2/V3
            </Link>
            <Link href="/builder" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              เรียงประโยค
            </Link>
            <Link href="/guide" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              สรุปสูตร 12 Tense
            </Link>
            <Link href="/progress" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              สถิติ
            </Link>
            <Link href="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              เข้าสู่ระบบ
            </Link>
          </nav>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            © 2026 TenseLab · Guest Mode ใช้งานได้ทันทีโดยไม่ต้องสมัคร
          </p>
        </div>
      </div>
    </footer>
  );
}
