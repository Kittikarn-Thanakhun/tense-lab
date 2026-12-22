import { WordRole } from "@/types/grammar";
import { cn } from "@/lib/utils";

interface WordChipProps {
  text: string;
  role: WordRole;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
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
  size = "md",
  title,
  className,
}: WordChipProps) {
  const baseClass = cn(
    "inline-flex items-center justify-center rounded-xl font-bold tracking-tight transition-all duration-150 select-none",
    size === "sm" ? "min-h-7 px-2.5 py-1 text-xs" : "min-h-10 px-3.5 py-1.5 text-sm sm:text-[15px]",
    `chip-${role}`,
    selected && "ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900",
    onClick && !disabled && "cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:translate-y-0",
    disabled && "cursor-not-allowed opacity-65",
    className,
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title}
        className={baseClass}
      >
        {text}
      </button>
    );
  }

  return (
    <span title={title} className={baseClass}>
      {text}
    </span>
  );
}
