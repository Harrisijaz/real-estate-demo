"use client";

import { useDroppable } from "@dnd-kit/core";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { motion } from "motion/react";
import { IconButton } from "@/components/ui/button";
import { PLOT_STYLES } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { formatBudget } from "@/lib/format";
import type { Lead, Status } from "@/lib/types";
import { PipelineCard } from "./pipeline-card";

export function PipelineColumn({
  status,
  leads,
  now,
  collapsed = false,
  onToggle,
}: {
  status: Status;
  leads: Lead[];
  now: number;
  collapsed?: boolean;
  onToggle?: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const total = leads.reduce((sum, l) => sum + l.budget, 0);
  const shell = cn(
    "shrink-0 snap-start scroll-ml-4 rounded-2xl border transition-[border-color,background-color] duration-150 md:scroll-ml-0",
    isOver ? "border-brand-ink bg-brand-soft" : "border-line bg-surface-2/60",
  );

  if (collapsed) {
    return (
      <section ref={setNodeRef} aria-label={`${status}, ${leads.length} leads`} className={cn(shell, "w-16")}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={false}
          aria-label={`Show ${leads.length} lost leads`}
          className="flex h-full min-h-64 w-full flex-col items-center gap-3 rounded-2xl py-4 text-muted hover:text-fg"
        >
          <ChevronsLeft size={20} aria-hidden />
          <span className="rounded-md bg-surface px-2 py-1 text-xs font-semibold">{leads.length}</span>
          <span className="font-display text-sm font-semibold [writing-mode:vertical-rl]">{status}</span>
        </button>
      </section>
    );
  }

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={`col-${status}`}
      className={cn(shell, "w-[80vw] max-w-80 p-2 md:w-60 md:min-w-60 md:max-w-none md:flex-1")}
    >
      <header className={cn("mb-2.5 flex min-h-16 items-center gap-2 rounded-xl px-3.5 py-2", PLOT_STYLES[status])}>
        <div>
          <h2 id={`col-${status}`} className="text-[13px] font-medium leading-tight tracking-normal">
            {status}
          </h2>
          <p className="mt-0.5 font-display text-xl font-bold leading-tight tracking-tight">
            {leads.length ? formatBudget(total) : "0 Lakh"}
          </p>
        </div>
        <span className="ml-auto min-w-7 rounded-md bg-surface text-fg px-2 py-1 text-center text-xs font-semibold">
          {leads.length}
        </span>
        {onToggle && (
          <IconButton label="Hide lost leads" aria-expanded onClick={onToggle} className="-mr-2 text-inherit!">
            <ChevronsRight size={20} aria-hidden />
          </IconButton>
        )}
      </header>
      <ul className="min-h-40 space-y-2.5">
        {leads.map((lead, i) => (
          <motion.li
            key={lead.id}
            layout="position"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.22, layout: { duration: 0.2 } }}
          >
            <PipelineCard lead={lead} now={now} />
          </motion.li>
        ))}
        {leads.length === 0 && (
          <li className="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-control px-4 text-center text-sm text-muted">
            Drop a lead here
          </li>
        )}
      </ul>
    </section>
  );
}
