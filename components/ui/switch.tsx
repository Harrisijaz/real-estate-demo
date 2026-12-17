import { cn } from "@/lib/cn";

/** The whole row is the target, so it stays easy to tap. */
export function Switch({
  checked,
  onChange,
  label,
  name,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  label: string;
  name?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={name}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-left text-[13px] text-muted hover:text-fg"
    >
      <span
        aria-hidden
        className={cn(
          "flex h-6 w-10 shrink-0 items-center rounded-full p-[3px] transition-colors",
          checked ? "bg-brand" : "bg-control",
        )}
      >
        <span className={cn("size-[18px] rounded-full bg-white transition-transform duration-200", checked && "translate-x-4")} />
      </span>
      {label}
    </button>
  );
}
