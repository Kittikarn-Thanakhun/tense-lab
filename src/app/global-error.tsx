"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="th">
      <body className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center text-slate-900">
        <h1 className="text-2xl font-extrabold">
          TenseLab เกิดข้อผิดพลาดร้ายแรง
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          กรุณากดปุ่มด้านล่างเพื่อโหลดหน้าเว็บใหม่
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 h-10 cursor-pointer rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white"
        >
          โหลดใหม่
        </button>
      </body>
    </html>
  );
}
