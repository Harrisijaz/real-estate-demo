"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { AssigneeSelect } from "@/components/team/assignee-select";
import { LateTag, SourceBadge, StatusBadge } from "@/components/ui/badge";
import { PlotMark } from "@/components/ui/plot-mark";
import { cn } from "@/lib/cn";
import { formatBudget, isLate, relativeTime } from "@/lib/format";
import type { Lead } from "@/lib/types";

/** Phone, area and source get their own columns when there is room, else sit under a neighbour. */
const WIDE = "hidden @4xl:table-cell";
const NARROW = "block text-muted @4xl:hidden";
const COLUMNS = [
  { title: "Name" },
  { title: "Phone", className: WIDE },
  { title: "Property" },
  { title: "Area", className: WIDE },
  { title: "Budget" },
  { title: "Source", className: WIDE },
  { title: "Status" },
  { title: "Agent" },
  { title: "Received" },
];

export function LeadTable({ leads, now }: { leads: Lead[]; now: number }) {
  return (
    <div className="card @container overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-2/60 text-[13px] text-muted">
            {COLUMNS.map((c) => (
              <th key={c.title} scope="col" className={cn("px-3 py-3 font-medium first:pl-5 last:pr-5", c.className)}>
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.map((lead, i) => (
            <motion.tr
              key={lead.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: Math.min(i, 12) * 0.025, duration: 0.25 }}
              className="relative h-16 border-b border-line last:border-b-0 hover:bg-surface-2 [&>td]:px-3 [&>td]:py-2 [&>td:first-child]:pl-5 [&>td:last-child]:pr-5"
            >
              <td className="font-medium">
                <span className="flex items-center gap-3">
                  <span className="hidden @3xl:block">
                    <PlotMark lead={lead} />
                  </span>
                  <span>
                    {/* The link stretches over the row, so the whole row opens the lead. */}
                    <Link href={`/leads/${lead.id}`} className="after:absolute after:inset-0 hover:text-brand-ink">
                      {lead.name}
                    </Link>
                    <span className={cn(NARROW, "whitespace-nowrap font-normal tabular-nums")}>{lead.phone}</span>
                  </span>
                </span>
              </td>
              <td className={cn(WIDE, "whitespace-nowrap tabular-nums text-muted")}>{lead.phone}</td>
              <td className="whitespace-nowrap">
                {lead.property}
                <span className={NARROW}>{lead.area}</span>
              </td>
              <td className={WIDE}>{lead.area}</td>
              <td className="whitespace-nowrap font-display text-[15px] font-semibold">{formatBudget(lead.budget)}</td>
              <td className={WIDE}>
                <SourceBadge source={lead.source} />
              </td>
              <td>
                <StatusBadge status={lead.status} />
                <span className={cn(NARROW, "mt-1.5")}>
                  <SourceBadge source={lead.source} />
                </span>
              </td>
              <td>
                <span className="-ml-1.5 block">
                  <AssigneeSelect lead={lead} compact />
                </span>
              </td>
              <td className="whitespace-nowrap text-muted">
                <span className="block">{relativeTime(lead.receivedAt, now)}</span>
                {isLate(lead, now) && (
                  <span className="mt-1 block">
                    <LateTag />
                  </span>
                )}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
