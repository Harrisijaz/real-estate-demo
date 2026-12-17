import Link from "next/link";
import { AssigneeSelect } from "@/components/team/assignee-select";
import { LateTag, SourceBadge, StatusBadge } from "@/components/ui/badge";
import { PlotMark } from "@/components/ui/plot-mark";
import { formatBudget, isLate, relativeTime } from "@/lib/format";
import type { Lead } from "@/lib/types";

export function LeadCard({ lead, now }: { lead: Lead; now: number }) {
  return (
    <div className="card lift relative h-full p-4">
      <span className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 items-center gap-3">
          <PlotMark lead={lead} />
          <span className="min-w-0">
            {/* The link stretches over the card; the agent menu sits above it. */}
            <Link href={`/leads/${lead.id}`} className="block font-medium after:absolute after:inset-0 after:rounded-2xl">
              {lead.name}
            </Link>
            <span className="block text-sm tabular-nums text-muted">{lead.phone}</span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[13px] text-muted">{relativeTime(lead.receivedAt, now)}</span>
          {isLate(lead, now) && <LateTag />}
        </span>
      </span>
      <span className="mt-3 flex items-baseline justify-between gap-3 text-sm">
        <span>
          {lead.property}, {lead.area}
        </span>
        <span className="shrink-0 font-display text-base font-semibold">{formatBudget(lead.budget)}</span>
      </span>
      <span className="-mb-2 -mr-1.5 mt-1 flex items-center justify-between">
        <span className="flex flex-wrap gap-2">
          <StatusBadge status={lead.status} />
          <SourceBadge source={lead.source} />
        </span>
        <AssigneeSelect lead={lead} compact />
      </span>
    </div>
  );
}
