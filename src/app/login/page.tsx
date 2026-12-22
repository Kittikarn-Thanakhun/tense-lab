"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Globe, Info, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { authFormSchema } from "@/lib/schemas";
import { cn, mapAuthErrorToThai } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackError = params.get("error");
  const supabase = createClient();
  const isConfigured = Boolean(supabase);

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "success" | "info";
    text: string;
  } | null>(() => {
    if (callbackError === "auth_failed") {
      return {
        type: "error",
        text: "ไม่สามารถยืนยันตัวตนจากผู้ให้บริการได้ กรุณาลองใหม่อีกครั้ง",
      };
    }
    if (callbackError === "not_configured") {
      return {
        type: "info",
        text: "ยังไม่ได้ตั้งค่า Supabase — คุณยังสามารถใช้งาน Guest Mode ได้ตามปกติ",
      };
    }
    return null;
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);

    const parsed = authFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setMessage({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
      });
      return;
    }

    if (!supabase) {
      setMessage({
        type: "info",
        text: "ยังไม่ได้ตั้งค่า Supabase — คุณยังสามารถใช้ Guest Mode ได้ตามปกติ",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } =
        mode === "login"
          ? await supabase.auth.signInWithPassword(parsed.data)
          : await supabase.auth.signUp(parsed.data);

      if (error) {
        setMessage({ type: "error", text: mapAuthErrorToThai(error.message) });
        return;
      }

      if (mode === "signup") {
        setMessage({
          type: "success",
          text: "สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชีก่อนเข้าสู่ระบบ",
        });
      } else {
        setMessage({ type: "success", text: "เข้าสู่ระบบสำเร็จ กำลังพาไปหน้าสถิติ..." });
        router.push("/progress");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (!supabase) {
      setMessage({
        type: "info",
        text: "กรุณาตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY ก่อนใช้งาน Google Login",
      });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setLoading(false);
      setMessage({ type: "error", text: mapAuthErrorToThai(error.message) });
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center justify-center px-4 py-10">
      <div className="surface-card w-full max-w-md p-7 shadow-xl shadow-slate-900/5 sm:p-8 dark:shadow-black/30">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-black text-white shadow-md">
            T
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            {mode === "login" ? "เข้าสู่ระบบ" : "สร้างบัญชีใหม่"}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            บันทึกคะแนนและ Daily Streak ข้ามอุปกรณ์ พร้อมรวมประวัติจาก Guest
            อัตโนมัติ
          </p>
        </div>

        {!isConfigured && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 text-xs text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
            <Info size={15} className="mt-0.5 shrink-0" />
            <span>
              โหมดทดสอบในเครื่อง: ยังไม่ได้ตั้งค่า Supabase แต่คุณใช้งาน Guest
              Mode ได้ครบทุกฟีเจอร์
            </span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setMessage(null);
            }}
            className={cn(
              "h-9 cursor-pointer rounded-lg text-xs font-bold transition",
              mode === "login"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-200"
                : "text-slate-600 dark:text-slate-300",
            )}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setMessage(null);
            }}
            className={cn(
              "h-9 cursor-pointer rounded-lg text-xs font-bold transition",
              mode === "signup"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-200"
                : "text-slate-600 dark:text-slate-300",
            )}
          >
            สมัครสมาชิก
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              อีเมล
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              รหัสผ่าน
            </span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {mode === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
          </button>

          {message && (
            <div
              role="status"
              className={cn(
                "rounded-xl border p-3 text-xs font-semibold",
                message.type === "error" &&
                  "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
                message.type === "success" &&
                  "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
                message.type === "info" &&
                  "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300",
              )}
            >
              {message.text}
            </div>
          )}
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span>หรือ</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Globe size={17} />
          ดำเนินการต่อด้วย Google
        </button>

        <Link
          href="/"
          className="mt-5 block text-center text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ใช้งานต่อแบบ Guest Mode →
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
          <div className="surface-card h-96 w-full animate-pulse" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
