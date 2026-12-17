import { cn } from "@/lib/cn";

export function FilterChips<T extends string>({
  label,
  options,
  value,
  counts,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | "All";
  counts: (option: T) => number;
  onChange: (value: T | "All") => void;
}) {
  return (
    <div role="group" aria-label={`Filter by ${label.toLowerCase()}`} className="flex min-w-0 items-center gap-3">
      <span className="hidden w-14 shrink-0 text-sm text-muted sm:block">{label}</span>
      <div className="scroll-row -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-1">
        {(["All", ...options] as const).map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={cn(
                "min-h-11 shrink-0 whitespace-nowrap rounded-[10px] border px-3 text-sm font-medium",
                active ? "border-brand bg-brand text-white" : "border-line bg-surface text-fg hover:border-control",
              )}
            >
              {option === "All" ? `All ${label === "Source" ? "sources" : "statuses"}` : option}
              {option !== "All" && (
                <span className={cn("ml-2 tabular-nums", active ? "text-white" : "text-muted")}> {counts(option)}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
