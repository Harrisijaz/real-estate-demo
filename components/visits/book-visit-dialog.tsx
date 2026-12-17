"use client";

import { CalendarCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { addDays, atTime, canRemind, daysBetween, formatDate, formatTime, toDateInput, toTimeInput } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Lead, Visit } from "@/lib/types";

const FIELD =
  "mt-1.5 block h-12 w-full min-w-0 rounded-[10px] border border-control bg-surface px-3.5 text-base text-fg aria-invalid:border-danger-ink";

function VisitForm({
  lead,
  visit,
  now,
  dismissLabel,
  onDismiss,
  onBooked,
}: {
  lead: Lead;
  visit?: Visit;
  now: number;
  dismissLabel: string;
  onDismiss: () => void;
  onBooked: () => void;
}) {
  const { actions } = useStore();
  const [initial] = useState(() => visit?.at ?? atTime(addDays(now, 2), 16));
  const [date, setDate] = useState(() => toDateInput(initial));
  const [time, setTime] = useState(() => toTimeInput(initial));
  const [address, setAddress] = useState(visit?.address ?? "");
  const [remind, setRemind] = useState(visit?.remind ?? true);
  const [tried, setTried] = useState(false);

  const at = new Date(`${date}T${time}`).getTime();
  const whenError = Number.isNaN(at) ? "Pick a date and a time." : at <= now ? "Pick a time that is still to come." : null;
  const addressError = address.trim() ? null : "Add the address, so the client knows where to come.";
  const remindable = !Number.isNaN(at) && canRemind(at, now);

  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (whenError || addressError) return;
    actions.bookVisit(lead, { at, address: address.trim(), remind: remind && remindable }, visit?.id);
    toast.success(`Visit ${visit ? "moved to" : "booked for"} ${formatDate(at)}, ${formatTime(at)}`, { description: lead.name });
    onBooked();
  }

  return (
    <form onSubmit={submit} noValidate>
      <p className="mb-5 text-sm text-muted">
        {lead.name} wants a {lead.property} in {lead.area}.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <label className="min-w-0 text-sm font-medium">
          Date
          <input
            type="date"
            value={date}
            min={toDateInput(now)}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={tried && !!whenError}
            aria-describedby="visit-when-error"
            className={FIELD}
          />
        </label>
        <label className="min-w-0 text-sm font-medium">
          Time
          <input
            type="time"
            value={time}
            step={900}
            onChange={(e) => setTime(e.target.value)}
            aria-invalid={tried && !!whenError}
            aria-describedby="visit-when-error"
            className={FIELD}
          />
        </label>
      </div>
      <p id="visit-when-error" role="alert" className="mt-1.5 text-sm text-danger-ink empty:hidden">
        {tried && whenError}
      </p>
      <label className="mt-4 block text-sm font-medium">
        Property address
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={`House 24, Street 7, ${lead.area}`}
          autoComplete="off"
          aria-invalid={tried && !!addressError}
          aria-describedby="visit-address-error"
          className={`${FIELD} placeholder:text-muted`}
        />
      </label>
      <p id="visit-address-error" role="alert" className="mt-1.5 text-sm text-danger-ink empty:hidden">
        {tried && addressError}
      </p>
      <div className="mt-3 flex min-h-11 items-center">
        {remindable ? (
          <Switch
            checked={remind}
            onChange={setRemind}
            label={remind ? "Reminder will be sent 1 day before" : "No reminder"}
            name="Reminder 1 day before"
          />
        ) : (
          <p className="text-[13px] text-muted">Less than a day away, so no reminder will be sent.</p>
        )}
      </div>
      <div className="mt-4 flex justify-end gap-3">
        <Button variant="ghost" onClick={onDismiss}>
          {dismissLabel}
        </Button>
        <Button type="submit">
          <CalendarCheck size={18} aria-hidden />
          {visit ? "Save visit" : "Book visit"}
        </Button>
      </div>
    </form>
  );
}

type Session = { leadId: string; key: number; open: boolean; dismissLabel: string; onSkip?: () => void };

/** One booking window per page. `open` starts it, `element` goes anywhere in the tree. */
export function useBookVisit() {
  const { state } = useStore();
  const [session, setSession] = useState<Session | null>(null);
  const lead = state?.leads.find((l) => l.id === session?.leadId);

  function open(leadId: string, options: { dismissLabel?: string; onSkip?: () => void } = {}) {
    setSession((s) => ({
      leadId,
      key: (s?.key ?? 0) + 1,
      open: true,
      dismissLabel: options.dismissLabel ?? "Cancel",
      onSkip: options.onSkip,
    }));
  }
  const close = () => setSession((s) => s && { ...s, open: false });

  function dismiss() {
    // The browser also reports the close that follows a booking.
    if (!session?.open) return;
    close();
    session.onSkip?.();
  }

  const visit = lead && state?.visits.find((v) => v.leadId === lead.id && daysBetween(state.now, v.at) >= 0);
  const element = (
    <Dialog open={!!session?.open && !!lead} onClose={dismiss} title={visit && session?.open ? "Change visit" : "Book visit"}>
      {session && lead && state && (
        <VisitForm
          key={session.key}
          lead={lead}
          visit={visit}
          now={state.now}
          dismissLabel={session.dismissLabel}
          onDismiss={dismiss}
          onBooked={close}
        />
      )}
    </Dialog>
  );
  return { open, element };
}
