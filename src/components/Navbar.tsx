"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Blocks,
  BookOpen,
  Cloud,
  CloudAlert,
  Flame,
  Home,
  Loader2,
  LogOut,
  Menu,
  Search,
  UserRound,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "./AuthProvider";
import { useAudio } from "./AudioProvider";
import { useProgress } from "@/hooks/useProgress";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "หน้าหลัก", icon: Home },
  { href: "/detective", label: "นักสืบ V2/V3", icon: Search },
  { href: "/builder", label: "เรียงประโยค", icon: Blocks },
  { href: "/guide", label: "สรุปสูตร", icon: BookOpen },
  { href: "/progress", label: "สถิติ", icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { soundEnabled, toggleSound } = useAudio();
  const { streak, dailyGoalProgress, syncStatus } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userLabel = user?.email
    ? user.email.split("@")[0].slice(0, 14)
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6"
        aria-label="เมนูนำทางหลัก"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-teal-500 text-sm font-black text-white shadow-sm shadow-indigo-500/25">
            T
          </span>
          <span>
            Tense<span className="text-indigo-600 dark:text-indigo-400">Lab</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden min-w-0 items-center gap-0.5 lg:flex lg:gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold whitespace-nowrap transition",
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white",
                )}
              >
                <Icon size={16} className="shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {streak.current > 0 && (
            <Link
              href="/progress"
              title={`ฝึกต่อเนื่อง ${streak.current} วัน · วันนี้ ${dailyGoalProgress.todayCount}/${dailyGoalProgress.goal} ข้อ`}
              className="hidden shrink-0 items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap text-amber-700 transition hover:bg-amber-100 sm:inline-flex dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Flame
                size={14}
                className="shrink-0 fill-amber-500 text-amber-500"
              />
              <span>{streak.current} วัน</span>
              <span className="rounded-md bg-amber-200/70 px-1.5 py-0.5 text-[10px] text-amber-900 dark:bg-amber-500/25 dark:text-amber-200">
                {dailyGoalProgress.todayCount}/{dailyGoalProgress.goal}
              </span>
            </Link>
          )}

          {/* Sound SFX Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={
              soundEnabled ? "ปิดเสียงเอฟเฟกต์" : "เปิดเสียงเอฟเฟกต์"
            }
            aria-pressed={soundEnabled}
            title={soundEnabled ? "เสียงเอฟเฟกต์: เปิด" : "เสียงเอฟเฟกต์: ปิด"}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <ThemeToggle />

          {user ? (
            <button
              type="button"
              onClick={() => signOut()}
              title={`ออกจากระบบ (${user.email}) · ${
                syncStatus === "synced"
                  ? "ซิงค์คลาวด์แล้ว"
                  : syncStatus === "syncing"
                    ? "กำลังซิงค์..."
                    : "ซิงค์คลาวด์ขัดข้อง"
              }`}
              className="hidden h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold whitespace-nowrap text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-red-500/40 dark:hover:bg-red-500/10 dark:hover:text-red-300"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-black text-indigo-700 uppercase dark:bg-indigo-500/25 dark:text-indigo-200">
                {userLabel?.[0] ?? "U"}
              </span>
              <span className="max-w-[88px] truncate">{userLabel}</span>
              {syncStatus === "syncing" ? (
                <Loader2
                  size={13}
                  className="shrink-0 animate-spin text-indigo-500"
                />
              ) : syncStatus === "error" ? (
                <CloudAlert size={13} className="shrink-0 text-amber-500" />
              ) : (
                <Cloud size={13} className="shrink-0 text-emerald-500" />
              )}
              <LogOut size={13} className="shrink-0 opacity-70" />
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold whitespace-nowrap text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
            >
              <UserRound size={15} className="shrink-0" />
              <span>เข้าสู่ระบบ</span>
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "ปิดเมนู" : "เปิดเมนู"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                    active
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
                  )}
                >
                  <Icon size={17} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
            {streak.current > 0 && (
              <div className="flex items-center justify-between px-3.5 py-2 text-sm font-bold text-amber-600 dark:text-amber-300">
                <span className="inline-flex items-center gap-2">
                  <Flame
                    size={16}
                    className="fill-amber-500 text-amber-500"
                  />
                  ฝึกต่อเนื่อง {streak.current} วัน
                </span>
                <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                  วันนี้ {dailyGoalProgress.todayCount}/{dailyGoalProgress.goal}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={toggleSound}
              className="flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-3">
                {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
                เสียงเอฟเฟกต์
              </span>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {soundEnabled ? "เปิดอยู่" : "ปิดอยู่"}
              </span>
            </button>
            {user ? (
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  setMobileOpen(false);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <LogOut size={17} />
                <span>ออกจากระบบ ({userLabel})</span>
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
              >
                <UserRound size={17} />
                <span>เข้าสู่ระบบ / สมัครสมาชิก</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
