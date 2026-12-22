import { TenseMeta, roleMeta } from "@/data/tenses";
import { WordChip } from "./WordChip";
import { cn } from "@/lib/utils";

export function FormulaBadge({
  tense,
  compact = false,
  className,
}: {
  tense: TenseMeta;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {tense.formula.map((item, index) =>
        item.text === "+" ? (
          <span
            key={index}
            aria-hidden="true"
            className="px-0.5 text-xs font-bold text-slate-400 dark:text-slate-500"
          >
            +
          </span>
        ) : (
          <WordChip
            key={index}
            text={item.text}
            role={item.role}
            size={compact ? "sm" : "md"}
            title={roleMeta[item.role].label}
          />
        ),
      )}
    </div>
  );
}
