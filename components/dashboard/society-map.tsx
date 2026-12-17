"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { PLOT_STYLES } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { AREAS } from "@/lib/data";
import { formatBudget, isLate, plotUnits, waitingFor } from "@/lib/format";
import { STATUSES, type Lead, type Status } from "@/lib/types";

const CELLS = 8;
const SPAN = { 1: "", 2: "col-span-2", 4: "col-span-2 row-span-2" };

/** The newest leads that fit the block, biggest first so they pack without holes. */
function fitPlots(leads: Lead[]) {
  let free = CELLS;
  const shown = leads.filter((l) => {
    const units = plotUnits(l.property);
    if (units > free) return false;
    free -= units;
    return true;
  });
  shown.sort((a, b) => plotUnits(b.property) - plotUnits(a.property));
  return { shown, free };
}

function describe(lead: Lead, now: number): string {
  const wait = isLate(lead, now) ? `, waiting ${waitingFor(lead.receivedAt, now)}` : "";
  return `${lead.name}, ${lead.property}, ${formatBudget(lead.budget)}, ${lead.status}${wait}`;
}

export function SocietyMap({ leads, now, lastAddedId }: { leads: Lead[]; now: number; lastAddedId: string | null }) {
  const [focus, setFocus] = useState<Lead | null>(null);
  const [only, setOnly] = useState<Status | null>(null);

  return (
    <section aria-labelledby="map-title" className="card @container overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 pt-5 sm:px-6">
        <h2 id="map-title" className="text-lg font-semibold">
          Your leads across Lahore
        </h2>
        <p className="min-h-5 text-sm text-muted" aria-hidden>
          {focus ? describe(focus, now) : "Each plot is a lead, drawn to size"}
        </p>
      </div>

      <div className="scroll-row overflow-x-auto overflow-y-hidden px-5 pb-6 pt-5 sm:px-6">
        <div className="map-roads auto-cols-[224px] grid-flow-col grid-rows-2 @lg:auto-cols-auto @lg:grid-flow-row @lg:grid-cols-2 @lg:grid-rows-none @4xl:grid-cols-4">
          {AREAS.map((area, blockIndex) => {
            const here = leads.filter((l) => l.area === area).sort((a, b) => b.receivedAt - a.receivedAt);
            const { shown, free } = fitPlots(here);
            return (
              <div key={area} className="map-block">
                <h3 className="mb-2 flex justify-between text-[13px] font-medium tracking-normal">
                  {area}
                  <span className="text-muted">
                    {here.length} {here.length === 1 ? "lead" : "leads"}
                  </span>
                </h3>
                <ul className="map-plots">
                  {shown.map((lead, i) => {
                    const added = lead.id === lastAddedId;
                    const units = plotUnits(lead.property);
                    const late = isLate(lead, now);
                    return (
                      <motion.li
                        key={lead.id}
                        layout
                        initial={{ opacity: 0, scale: added ? 0.2 : 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={
                          added
                            ? { type: "spring", stiffness: 260, damping: 16 }
                            : { delay: 0.1 + blockIndex * 0.05 + i * 0.03, duration: 0.3, ease: "easeOut" }
                        }
                        className={SPAN[units]}
                      >
                        <Link
                          href={`/leads/${lead.id}`}
                          aria-label={describe(lead, now)}
                          onMouseEnter={() => setFocus(lead)}
                          onMouseLeave={() => setFocus(null)}
                          onFocus={() => setFocus(lead)}
                          onBlur={() => setFocus(null)}
                          className={cn(
                            "relative flex size-full items-end overflow-hidden rounded-[4px] px-1.5 py-1 transition-[opacity,filter] duration-150 hover:brightness-110",
                            PLOT_STYLES[lead.status],
                            added && "ring-3 ring-accent ring-offset-2 ring-offset-surface",
                            only && only !== lead.status && "opacity-15",
                          )}
                        >
                          {late && (
                            <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-white bg-danger animate-late" />
                          )}
                          <span className={cn("truncate font-medium leading-tight", units === 4 ? "text-sm" : "text-xs")}>
                            {lead.name.split(" ")[0]}
                            {units === 4 && <span className="block text-xs font-normal">{formatBudget(lead.budget)}</span>}
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                  {Array.from({ length: free }, (_, i) => (
                    <li key={`empty-${i}`} aria-hidden className="rounded-[4px] border border-line bg-surface-2/60" />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div
        role="group"
        aria-label="Highlight a status on the map"
        className="scroll-row flex items-center gap-1 overflow-x-auto border-t border-line px-3 py-1.5 sm:px-4"
      >
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={only === status}
            onClick={() => setOnly(only === status ? null : status)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[10px] px-2.5 text-[13px] font-medium",
              only === status ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
            )}
          >
            <span aria-hidden className={cn("size-3 rounded-[3px]", PLOT_STYLES[status])} />
            {status}
          </button>
        ))}
        <span className="ml-auto hidden shrink-0 items-center gap-2 px-2.5 text-[13px] text-muted lg:inline-flex">
          <span aria-hidden className="size-2.5 rounded-full bg-danger" />
          Waiting over an hour
        </span>
      </div>
    </section>
  );
}
