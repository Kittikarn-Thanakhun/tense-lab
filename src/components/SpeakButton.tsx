"use client";

import { useId } from "react";
import { Square, Volume2 } from "lucide-react";
import { useAudio } from "./AudioProvider";
import { cn } from "@/lib/utils";

interface SpeakButtonProps {
  text: string;
  id?: string;
  showSlow?: boolean;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}

export function SpeakButton({
  text,
  id,
  showSlow = true,
  size = "sm",
  label,
  className,
}: SpeakButtonProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const normalId = `${baseId}:1`;
  const slowId = `${baseId}:0.75`;

  const { speechSupported, activeSpeechId, speak } = useAudio();

  if (!speechSupported) return null;

  const isPlayingNormal = activeSpeechId === normalId;
  const isPlayingSlow = activeSpeechId === slowId;

  const hClass = size === "md" ? "h-9 px-3 text-xs" : "h-8 px-2.5 text-[11px]";

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      role="group"
      aria-label="ฟังเสียงอ่านภาษาอังกฤษ"
    >
      <button
        type="button"
        onClick={() => speak(normalId, text, 1.0)}
        title={isPlayingNormal ? "หยุดเสียงอ่าน" : "ฟังเสียงอ่าน (ปกติ 1.0x)"}
        aria-label={
          isPlayingNormal
            ? "หยุดเสียงอ่าน"
            : `ฟังเสียงอ่านประโยค: ${text}`
        }
        aria-pressed={isPlayingNormal}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border font-bold transition",
          hClass,
          isPlayingNormal
            ? "border-indigo-400 bg-indigo-600 text-white shadow-sm dark:border-indigo-400 dark:bg-indigo-500"
            : "border-slate-200 bg-white/90 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300",
        )}
      >
        {isPlayingNormal ? (
          <Square size={12} className="fill-current" />
        ) : (
          <Volume2 size={14} />
        )}
        <span>{isPlayingNormal ? "กำลังอ่าน" : (label ?? "ฟัง")}</span>
      </button>

      {showSlow && (
        <button
          type="button"
          onClick={() => speak(slowId, text, 0.75)}
          title={isPlayingSlow ? "หยุดเสียงอ่าน" : "ฟังแบบช้า (0.75x)"}
          aria-label={
            isPlayingSlow
              ? "หยุดเสียงอ่าน"
              : `ฟังแบบช้า 0.75x: ${text}`
          }
          aria-pressed={isPlayingSlow}
          className={cn(
            "inline-flex cursor-pointer items-center justify-center rounded-xl border font-extrabold transition",
            hClass,
            isPlayingSlow
              ? "border-teal-400 bg-teal-600 text-white shadow-sm dark:border-teal-400 dark:bg-teal-500"
              : "border-slate-200 bg-white/90 text-slate-500 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:border-teal-500/40 dark:hover:bg-teal-500/15 dark:hover:text-teal-300",
          )}
        >
          0.75x
        </button>
      )}
    </div>
  );
}
