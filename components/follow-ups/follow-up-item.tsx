"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { dueGroup, dueLabel, formatDate, relativeTime } from "@/lib/format";
import type { FollowUp, Lead } from "@/lib/types";

function CheckButton({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      title={done ? "Mark not done" : "Mark done"}
      onClick={onToggle}
      className="group relative -m-2 flex size-11 shrink-0 items-center justify-center rounded-full"
    >
      {/* A ring that spreads out once when the item is ticked. */}
      <motion.span
        aria-hidden
        className="absolute size-7 rounded-full bg-brand-ink"
        initial={false}
        animate={done ? { scale: [0.8, 1.9], opacity: [0.35, 0] } : { scale: 0.8, opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      <motion.span
        aria-hidden
        className={cn(
          "relative flex size-7 items-center justify-center rounded-full border-2",
          done ? "border-brand bg-brand" : "border-control bg-surface group-hover:border-brand-ink",
        )}
        initial={false}
        animate={done ? { scale: [1, 0.8, 1.12, 1] } : { scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="#fff"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={false}
            animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
            transition={{ duration: 0.28, delay: done ? 0.12 : 0 }}
          />
        </svg>
      </motion.span>
    </button>
  );
}

export function FollowUpItem({
  item,
  lead,
  now,
  index,
  onToggle,
}: {
  item: FollowUp;
  lead: Lead;
  now: number;
  index: number;
  onToggle: () => void;
}) {
  const done = item.doneAt !== null;
  const group = dueGroup(item, now);
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 32, transition: { duration: 0.2 } }}
      transition={{ delay: index * 0.04, duration: 0.25, layout: { type: "spring", stiffness: 400, damping: 38 } }}
      className="flex items-start gap-4 border-t border-line px-5 py-4 first:border-t-0"
    >
      <CheckButton done={done} label={`Mark done: ${lead.name}, ${item.note}`} onToggle={onToggle} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-col items-start sm:flex-row sm:items-baseline sm:justify-between sm:gap-x-4">
          <Link
            href={`/leads/${lead.id}`}
            className="-my-2.5 inline-flex min-h-11 items-center font-medium hover:text-brand-ink hover:underline"
          >
            {lead.name}
          </Link>
          <span
            className={cn(
              "text-[13px] font-medium",
              done || group === "upcoming" ? "text-muted" : group === "overdue" ? "text-danger-ink" : "text-accent-ink",
            )}
          >
            {item.doneAt !== null
              ? `Done ${relativeTime(item.doneAt, now).toLowerCase()}`
              : `${dueLabel(item.dueAt, now)}, ${formatDate(item.dueAt)}`}
          </span>
        </div>
        <p className="text-sm text-muted">
          {lead.property}, {lead.area}
        </p>
        <p className={cn("mt-1.5 text-[15px]", done && "text-muted line-through")}>{item.note}</p>
      </div>
    </motion.li>
  );
}
