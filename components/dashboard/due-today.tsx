import Link from "next/link";
import { PlotMark } from "@/components/ui/plot-mark";
import type { FollowUp, Lead } from "@/lib/types";

export function DueToday({ items, leads }: { items: FollowUp[]; leads: Lead[] }) {
  return (
    <section aria-labelledby="due-title" className="card overflow-hidden">
      <div className="flex items-center justify-between py-2 pl-5 pr-3">
        <h2 id="due-title" className="text-lg font-semibold">
          Due today
        </h2>
        <Link
          href="/follow-ups"
          className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-brand-ink hover:underline"
        >
          {items.length > 3 ? `See all ${items.length}` : "All follow-ups"}
        </Link>
      </div>
      {items.length === 0 && <p className="border-t border-line px-5 py-6 text-sm text-muted">Nothing left for today.</p>}
      <ul>
        {items.slice(0, 3).map((item) => {
          const lead = leads.find((l) => l.id === item.leadId);
          if (!lead) return null;
          return (
            <li key={item.id} className="border-t border-line">
              <Link href={`/leads/${lead.id}`} className="flex items-center gap-3 px-5 py-3 -outline-offset-2 hover:bg-surface-2">
                <PlotMark lead={lead} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium">{lead.name}</span>
                  <span className="block text-[13px] text-muted">{item.note}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
