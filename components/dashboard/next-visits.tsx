import Link from "next/link";
import { PlotMark } from "@/components/ui/plot-mark";
import { daysBetween, formatDate, formatTime } from "@/lib/format";
import type { Lead, Visit } from "@/lib/types";

export function NextVisits({ visits, leads, now }: { visits: Visit[]; leads: Lead[]; now: number }) {
  return (
    <section aria-labelledby="visits-title" className="card overflow-hidden">
      <div className="flex items-center justify-between py-2 pl-5 pr-3">
        <h2 id="visits-title" className="text-lg font-semibold">
          Next visits
        </h2>
        <Link
          href="/visits"
          className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-brand-ink hover:underline"
        >
          All visits
        </Link>
      </div>
      {visits.length === 0 && <p className="border-t border-line px-5 py-6 text-sm text-muted">Book a visit from any lead.</p>}
      <ul>
        {visits.slice(0, 3).map((visit) => {
          const lead = leads.find((l) => l.id === visit.leadId);
          if (!lead) return null;
          const days = daysBetween(now, visit.at);
          const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : formatDate(visit.at);
          return (
            <li key={visit.id} className="border-t border-line">
              <Link href={`/leads/${lead.id}`} className="flex items-center gap-3 px-5 py-3 -outline-offset-2 hover:bg-surface-2">
                <PlotMark lead={lead} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium">{lead.name}</span>
                  <span className="block text-[13px] text-muted">
                    {day}, {formatTime(visit.at)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
