import { cn } from "@/lib/cn";
import type { Source, Status } from "@/lib/types";

export const STATUS_STYLES: Record<Status, string> = {
  New: "bg-brand-soft text-brand-ink",
  Contacted: "bg-info-soft text-info-ink",
  "Visit booked": "bg-accent-soft text-accent-ink",
  "Deal closed": "bg-success-soft text-success-ink",
  Lost: "bg-surface-2 text-muted",
};

/** Solid status colours, shared by the map, plot marks and pipeline headers. */
export const PLOT_STYLES: Record<Status, string> = {
  New: "bg-plot-new text-white",
  Contacted: "bg-plot-contacted text-white",
  "Visit booked": "bg-plot-visit text-[#1b1206]",
  "Deal closed": "bg-plot-closed text-white",
  Lost: "bg-plot-lost text-fg",
};

export const SOURCE_COLORS: Record<Source, string> = {
  Zameen: "var(--src-zameen)",
  Facebook: "var(--src-facebook)",
  WhatsApp: "var(--src-whatsapp)",
  Website: "var(--src-website)",
};

const BASE = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md text-xs font-medium leading-none";

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn(BASE, "px-2.5 py-1.5", STATUS_STYLES[status])}>{status}</span>;
}

export function SourceBadge({ source }: { source: Source }) {
  return (
    <span className={cn(BASE, "border border-line px-2.5 py-[5px] text-fg")}>
      <span aria-hidden className="size-2 rounded-full" style={{ background: SOURCE_COLORS[source] }} />
      {source}
    </span>
  );
}

export function LateTag() {
  return (
    <span className={cn(BASE, "bg-danger-soft px-2 py-1 text-danger-ink")}>
      <span aria-hidden className="size-2 rounded-full bg-danger animate-late" />
      Reply late
    </span>
  );
}
