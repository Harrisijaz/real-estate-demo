"use client";

import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { STATUS_STYLES } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { STATUSES, type Lead, type Status } from "@/lib/types";

export function StatusSelect({ lead, onVisitBooked }: { lead: Lead; onVisitBooked: () => void }) {
  const { actions } = useStore();
  return (
    <span className="relative inline-flex w-full sm:w-auto">
      <select
        aria-label="Status"
        value={lead.status}
        onChange={(e) => {
          const status = e.target.value as Status;
          actions.setStatus(lead.id, status);
          if (status === "Visit booked") onVisitBooked();
          else toast.success(`${lead.name} moved to ${status}`);
        }}
        className={cn(
          "h-11 w-full appearance-none rounded-xl border border-control/60 pl-4 pr-10 text-sm font-semibold",
          STATUS_STYLES[lead.status],
        )}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s} className="bg-surface text-fg">
            {s}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent!",
          STATUS_STYLES[lead.status],
        )}
      />
    </span>
  );
}
