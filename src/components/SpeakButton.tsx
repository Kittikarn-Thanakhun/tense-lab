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
  const hClass = size === "md" ? "h-8 text-xs" : "h-7 text-[11px]";

  if (!showSlow) {
    return (
      <button
        type="button"
        onClick={() => speak(normalId, text, 1.0)}
        title={isPlayingNormal ? "หยุดเสียงอ่าน" : "ฟังเสียงอ่าน"}
        aria-label={
          isPlayingNormal ? "หยุดเสียงอ่าน" : `ฟังเสียงอ่านประโยค: ${text}`
        }
        aria-pressed={isPlayingNormal}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 font-semibold transition",
          hClass,
          isPlayingNormal
            ? "bg-indigo-600 text-white dark:bg-indigo-500"
            : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white",
          className,
        )}
      >
        {isPlayingNormal ? (
          <Square size={11} className="fill-current" />
        ) : (
          <Volume2 size={14} />
        )}
        {label && <span>{isPlayingNormal ? "กำลังอ่าน" : label}</span>}
      </button>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center overflow-hidden rounded-full border border-slate-200/80 bg-white/80 dark:border-slate-700/80 dark:bg-slate-800/80",
        className,
      )}
      role="group"
      aria-label="ฟังเสียงอ่านภาษาอังกฤษ"
    >
      <button
        type="button"
        onClick={() => speak(normalId, text, 1.0)}
        title={isPlayingNormal ? "หยุดเสียงอ่าน" : "ฟังเสียงอ่าน (1.0x)"}
        aria-label={
          isPlayingNormal ? "หยุดเสียงอ่าน" : `ฟังเสียงอ่านประโยค: ${text}`
        }
        aria-pressed={isPlayingNormal}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 px-2.5 font-semibold transition",
          hClass,
          isPlayingNormal
            ? "bg-indigo-600 text-white dark:bg-indigo-500"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white",
        )}
      >
        {isPlayingNormal ? (
          <Square size={11} className="fill-current" />
        ) : (
          <Volume2 size={13} />
        )}
        <span>{isPlayingNormal ? "หยุด" : (label ?? "ฟัง")}</span>
      </button>

      <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />

      <button
        type="button"
        onClick={() => speak(slowId, text, 0.75)}
        title={isPlayingSlow ? "หยุดเสียงอ่าน" : "ฟังแบบช้า (0.75x)"}
        aria-label={
          isPlayingSlow ? "หยุดเสียงอ่าน" : `ฟังแบบช้า 0.75x: ${text}`
        }
        aria-pressed={isPlayingSlow}
        className={cn(
          "inline-flex cursor-pointer items-center px-2 font-bold transition",
          hClass,
          isPlayingSlow
            ? "bg-teal-600 text-white dark:bg-teal-500"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white",
        )}
      >
        0.75x
      </button>
    </div>
  );
}
