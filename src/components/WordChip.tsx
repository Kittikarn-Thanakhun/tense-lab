import { WordRole } from "@/types/grammar";
import { cn } from "@/lib/utils";

interface WordChipProps {
  text: string;
  role: WordRole;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  masked?: boolean;
  size?: "sm" | "md";
  title?: string;
  className?: string;
}

export function WordChip({
  text,
  role,
  onClick,
  disabled = false,
  selected = false,
  masked = false,
  size = "md",
  title,
  className,
}: WordChipProps) {
  const baseClass = cn(
    "inline-flex items-center justify-center rounded-xl font-bold tracking-tight transition-all duration-150 select-none",
    size === "sm"
      ? "min-h-7 px-2.5 py-1 text-xs"
      : "min-h-10 px-3.5 py-1.5 text-sm sm:text-[15px]",
    masked
      ? "border border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
      : `chip-${role}`,
    selected && "ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900",
    onClick && !disabled && "cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0",
    disabled && "cursor-not-allowed opacity-65",
    className,
  );

  const effectiveTitle = masked ? undefined : title;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={effectiveTitle}
        className={baseClass}
      >
        {text}
      </button>
    );
  }

  return (
    <span title={effectiveTitle} className={baseClass}>
      {text}
    </span>
  );
}
