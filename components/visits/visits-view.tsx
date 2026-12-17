"use client";

import { AnimatePresence } from "motion/react";
import { PageHeader } from "@/components/ui/page-header";
import { ListSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { daysBetween, plural, startOfDay, visitGroup, type VisitGroup } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Visit } from "@/lib/types";
import { useBookVisit } from "./book-visit-dialog";
import { VisitRow } from "./visit-row";

const SECTIONS: { id: VisitGroup; title: string; empty: string }[] = [
  { id: "today", title: "Today", empty: "No visits today." },
  { id: "upcoming", title: "Upcoming", empty: "Nothing booked yet. Open a lead and choose Book visit." },
  { id: "past", title: "Past", empty: "Finished visits appear here." },
];

/** A calendar leaf: weekday, day, month. */
function DateTile({ day, tone }: { day: number; tone: VisitGroup }) {
  const d = new Date(day);
  const part = (options: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", options);
  return (
    <div
      className={cn(
        "flex w-16 shrink-0 flex-col items-center self-start overflow-hidden rounded-xl border text-center",
        tone === "today" ? "border-accent" : "border-line",
      )}
    >
      <span
        className={cn(
          "w-full py-1 text-xs font-semibold",
          tone === "today" ? "bg-accent text-[#1b1206]" : tone === "upcoming" ? "bg-brand text-white" : "bg-surface-2 text-muted",
        )}
      >
        {part({ weekday: "short" })}
      </span>
      <span className={cn("pt-1.5 font-display text-[26px] font-bold leading-none", tone === "past" && "text-muted")}>
        {d.getDate()}
      </span>
      <span className="pb-1.5 pt-0.5 text-xs text-muted">{part({ month: "short" })}</span>
    </div>
  );
}

export function VisitsView() {
  const { state } = useStore();
  const booking = useBookVisit();

  if (!state) {
    return (
      <>
        <PageHeader title="Site visits" />
        <ListSkeleton rows={5} />
      </>
    );
  }

  const { visits, leads, now } = state;
  const known = visits.filter((v) => leads.some((l) => l.id === v.leadId));
  const soon = known.filter((v) => daysBetween(now, v.at) >= 0 && daysBetween(now, v.at) < 7).length;

  return (
    <>
      <PageHeader
        title="Site visits"
        summary={soon ? `${plural(soon, "visit")} in the next 7 days.` : "No visits in the next 7 days."}
      />
      <div className="space-y-6">
        {SECTIONS.map((section) => {
          const items = known
            .filter((v) => visitGroup(v, now) === section.id)
            .sort((a, b) => (section.id === "past" ? b.at - a.at : a.at - b.at));
          const days = new Map<number, Visit[]>();
          items.forEach((v) => days.set(startOfDay(v.at), [...(days.get(startOfDay(v.at)) ?? []), v]));
          return (
            <section key={section.id} aria-labelledby={`visits-${section.id}`} className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
                <h2 id={`visits-${section.id}`} className="text-lg font-semibold">
                  {section.title}
                </h2>
                <span className="min-w-7 rounded-md bg-surface-2 px-2 py-1 text-center text-xs font-semibold">
                  {items.length}
                </span>
              </div>
              {items.length === 0 && <p className="px-5 py-6 text-sm text-muted sm:px-6">{section.empty}</p>}
              {[...days].map(([day, list]) => (
                <div key={day} className="flex gap-4 border-t border-line px-5 first-of-type:border-t-0 sm:gap-6 sm:px-6">
                  <div className="py-4">
                    <DateTile day={day} tone={section.id} />
                  </div>
                  <ul className="min-w-0 flex-1">
                    <AnimatePresence initial={false}>
                      {list.map((visit) => {
                        const lead = leads.find((l) => l.id === visit.leadId);
                        return (
                          lead && (
                            <VisitRow
                              key={visit.id}
                              visit={visit}
                              lead={lead}
                              now={now}
                              past={section.id === "past"}
                              onChange={() => booking.open(lead.id)}
                            />
                          )
                        );
                      })}
                    </AnimatePresence>
                  </ul>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      {booking.element}
    </>
  );
}
