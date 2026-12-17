"use client";

import { BellRing, MapPin } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { toast } from "sonner";
import { Avatar } from "@/components/team/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { canRemind, formatTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Lead, Visit } from "@/lib/types";

export function VisitRow({
  visit,
  lead,
  now,
  past,
  onChange,
}: {
  visit: Visit;
  lead: Lead;
  now: number;
  past: boolean;
  onChange: () => void;
}) {
  const { actions } = useStore();

  function cancel() {
    actions.cancelVisit(visit.id);
    toast(`Visit with ${lead.name} cancelled`, { action: { label: "Undo", onClick: () => actions.addVisit(visit) } });
  }

  function setReminder(on: boolean) {
    actions.setReminder(visit.id, on);
    toast(on ? `${lead.name} will get a reminder 1 day before (demo)` : `Reminder for ${lead.name} turned off`);
  }

  return (
    <motion.li
      layout="position"
      exit={{ opacity: 0, x: 32, transition: { duration: 0.2 } }}
      className="flex flex-col gap-x-5 gap-y-1 border-t border-line py-4 first:border-t-0 sm:flex-row"
    >
      <p className={cn("w-24 shrink-0 font-display text-lg font-semibold", past && "text-muted")}>{formatTime(visit.at)}</p>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/leads/${lead.id}`}
            className="-my-2 inline-flex min-h-11 items-center text-base font-medium hover:text-brand-ink hover:underline"
          >
            {lead.name}
          </Link>
          <span className="flex items-center gap-2 text-[13px] text-muted">
            <Avatar agent={lead.assignedTo} small />
            {lead.assignedTo}
          </span>
        </div>
        <p className="text-sm text-muted">{lead.property}</p>
        <p className="mt-1.5 flex items-start gap-2 text-[15px]">
          <MapPin size={16} aria-hidden className="mt-[3px] shrink-0 text-muted" />
          {visit.address}
        </p>
        {!past && (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
            {canRemind(visit.at, now) ? (
              <Switch
                checked={visit.remind}
                onChange={setReminder}
                label={visit.remind ? "Reminder will be sent 1 day before" : "Reminder is off"}
                name={`Reminder for ${lead.name}, 1 day before`}
              />
            ) : (
              <p className="flex min-h-11 items-center gap-2 text-[13px] text-muted">
                <BellRing size={16} aria-hidden />
                {visit.remind ? "Reminder was sent 1 day before" : "No reminder for this visit"}
              </p>
            )}
            <span className="-mx-3 flex">
              <Button
                variant="ghost"
                className="px-3! text-brand-ink!"
                onClick={onChange}
                aria-label={`Change visit with ${lead.name}`}
              >
                Change
              </Button>
              <Button variant="ghost" className="px-3!" onClick={cancel} aria-label={`Cancel visit with ${lead.name}`}>
                Cancel
              </Button>
            </span>
          </div>
        )}
      </div>
    </motion.li>
  );
}
