"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { LateTag, SourceBadge } from "@/components/ui/badge";
import { PlotMark } from "@/components/ui/plot-mark";
import { cn } from "@/lib/cn";
import { formatBudget, isLate, relativeTime } from "@/lib/format";
import type { Lead } from "@/lib/types";

export function RecentLeads({ leads, now, lastAddedId }: { leads: Lead[]; now: number; lastAddedId: string | null }) {
  return (
    <ul className="relative overflow-hidden">
      <AnimatePresence mode="popLayout">
        {leads.map((lead, i) => {
          const added = lead.id === lastAddedId;
          return (
            <motion.li
              key={lead.id}
              layout="position"
              initial={added ? { opacity: 0, x: -48 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                layout: { type: "spring", stiffness: 380, damping: 36 },
                default: added ? { type: "spring", stiffness: 260, damping: 26 } : { delay: i * 0.05, duration: 0.25 },
              }}
              className="border-t border-line first:border-t-0"
            >
              <Link
                href={`/leads/${lead.id}`}
                className={cn(
                  "flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 -outline-offset-2 hover:bg-surface-2",
                  added && "bg-accent-soft",
                )}
              >
                <span className="flex min-w-0 flex-1 basis-full items-center gap-3.5 sm:basis-44">
                  <PlotMark lead={lead} />
                  <span className="min-w-0">
                    <span className="block font-medium">{lead.name}</span>
                    <span className="block text-sm text-muted">
                      {lead.property}, {lead.area}
                    </span>
                  </span>
                </span>
                <span className="hidden w-24 font-display text-[15px] font-semibold lg:block">{formatBudget(lead.budget)}</span>
                <span className="flex items-center gap-2 sm:w-52 sm:justify-end">
                  {isLate(lead, now) && <LateTag />}
                  <SourceBadge source={lead.source} />
                </span>
                <span className="ml-auto text-right text-[13px] text-muted sm:w-20">{relativeTime(lead.receivedAt, now)}</span>
              </Link>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
