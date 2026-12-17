"use client";

import { ArrowLeft, CalendarCheck, CalendarPlus, MapPin, MessageCircle, Send, UserX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AssigneeSelect } from "@/components/team/assignee-select";
import { LateTag, PLOT_STYLES, SourceBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlotMark } from "@/components/ui/plot-mark";
import { DetailSkeleton } from "@/components/ui/skeleton";
import { useBookVisit } from "@/components/visits/book-visit-dialog";
import { cn } from "@/lib/cn";
import { daysBetween, dueGroup, dueLabel, formatBudget, formatDate, formatTime, isLate, relativeTime } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Lead, Status, Visit } from "@/lib/types";
import { ChatTimeline } from "./chat-timeline";
import { CopyPhone } from "./copy-phone";
import { ReplyDialog } from "./reply-dialog";
import { StatusSelect } from "./status-select";

const FOLLOW_UP_OPTIONS = [
  { label: "Tomorrow", days: 1 },
  { label: "In 3 days", days: 3 },
  { label: "In 1 week", days: 7 },
];

function BackLink() {
  return (
    <Link
      href="/leads"
      className="-ml-2 mb-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted hover:text-fg"
    >
      <ArrowLeft size={18} aria-hidden />
      All leads
    </Link>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-1 font-display text-[17px] font-semibold">{children}</dd>
    </div>
  );
}

const STAGES: Status[] = ["New", "Contacted", "Visit booked", "Deal closed"];

/** How far the lead has come. A lost lead shows no progress. */
function StageBar({ status }: { status: Status }) {
  const reached = STAGES.indexOf(status);
  return (
    <ol className="mt-5 grid grid-cols-4 gap-1" aria-label={`Progress: ${status}`}>
      {STAGES.map((stage, i) => (
        <li key={stage} aria-current={i === reached ? "step" : undefined}>
          <span
            className={cn(
              "block h-2 rounded-[3px] transition-colors duration-300",
              i <= reached ? PLOT_STYLES[status] : "bg-surface-2",
            )}
          />
          <span className={cn("mt-2 block text-xs sm:text-[13px]", i === reached ? "font-semibold text-fg" : "text-muted")}>
            {stage}
          </span>
        </li>
      ))}
    </ol>
  );
}

function VisitCard({ visit, onChange }: { visit: Visit; onChange: () => void }) {
  return (
    <section aria-labelledby="visit-title" className="card p-5">
      <h2 id="visit-title" className="flex items-center gap-2 text-lg font-semibold">
        <CalendarCheck size={18} aria-hidden className="text-accent-ink" />
        Site visit
      </h2>
      <p className="mt-2 font-display text-xl font-bold tracking-tight">
        {formatDate(visit.at)}, {formatTime(visit.at)}
      </p>
      <p className="mb-4 mt-1 flex items-start gap-1.5 text-sm text-muted">
        <MapPin size={15} aria-hidden className="mt-0.5 shrink-0" />
        {visit.address}
      </p>
      <Button variant="secondary" className="w-full" onClick={onChange}>
        Change visit
      </Button>
    </section>
  );
}

function FollowUpCard({ lead }: { lead: Lead }) {
  const { state, actions } = useStore();
  const open = state?.followUps.find((f) => f.leadId === lead.id && f.doneAt === null);
  const overdue = open && state && dueGroup(open, state.now) === "overdue";

  function set(days: number) {
    const { dueAt, moved } = actions.setFollowUp(lead, days);
    toast.success(`Follow-up ${moved ? "moved to" : "set for"} ${formatDate(dueAt)}`, { description: lead.name });
  }

  return (
    <section aria-labelledby="follow-up-title" className="card p-5">
      <h2 id="follow-up-title" className="flex items-center gap-2 text-lg font-semibold">
        <CalendarPlus size={18} aria-hidden className="text-muted" />
        Set follow-up
      </h2>
      <p className={cn("mb-4 mt-1 text-sm", overdue ? "font-medium text-danger-ink" : "text-muted")}>
        {open && state ? `${dueLabel(open.dueAt, state.now)} (${formatDate(open.dueAt)})` : "No follow-up set yet"}
      </p>
      <div className="grid grid-cols-3 gap-2 lg:max-xl:grid-cols-1">
        {FOLLOW_UP_OPTIONS.map((o) => (
          <Button key={o.days} variant="secondary" className="whitespace-nowrap px-1!" onClick={() => set(o.days)}>
            {o.label}
          </Button>
        ))}
      </div>
    </section>
  );
}

function NotesCard({ lead }: { lead: Lead }) {
  const { actions } = useStore();
  return (
    <section className="card p-5">
      <label htmlFor="notes" className="font-display text-lg font-semibold">
        Notes
      </label>
      <textarea
        id="notes"
        rows={5}
        value={lead.notes}
        onChange={(e) => actions.setNotes(lead.id, e.target.value)}
        placeholder="Budget limits, family size, who decides"
        aria-describedby="notes-hint"
        className="mt-3 block w-full resize-y rounded-xl border border-control bg-surface px-3.5 py-3 text-base leading-relaxed placeholder:text-muted sm:text-sm"
      />
      <p id="notes-hint" className="mt-2 text-[13px] text-muted">
        Saved on this device as you type
      </p>
    </section>
  );
}

export function LeadDetailView({ id }: { id: string }) {
  const { state } = useStore();
  const [replying, setReplying] = useState(false);
  const booking = useBookVisit();

  if (!state) {
    return (
      <>
        <BackLink />
        <DetailSkeleton />
      </>
    );
  }

  const lead = state.leads.find((l) => l.id === id);
  const visit = state.visits.find((v) => v.leadId === id && daysBetween(state.now, v.at) >= 0);
  if (!lead) {
    return (
      <div className="card mt-4 flex flex-col items-center px-6 py-16 text-center">
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-2 text-muted">
          <UserX size={22} aria-hidden />
        </span>
        <h1 className="text-xl font-semibold">Lead not found</h1>
        <p className="mb-4 mt-1 max-w-sm text-sm text-muted">Simulated leads are removed when the demo data is reset.</p>
        <Link
          href="/leads"
          className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Go to all leads
        </Link>
      </div>
    );
  }

  return (
    <>
      <BackLink />
      <header className="card mb-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <PlotMark lead={lead} large />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="text-2xl font-bold leading-tight sm:text-[34px]">{lead.name}</h1>
                {isLate(lead, state.now) && <LateTag />}
              </div>
              <CopyPhone phone={lead.phone} />
            </div>
          </div>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <StatusSelect
              lead={lead}
              onVisitBooked={() =>
                booking.open(lead.id, {
                  dismissLabel: "Book later",
                  onSkip: () => toast.success(`${lead.name} moved to Visit booked`),
                })
              }
            />
            <Button variant="secondary" onClick={() => booking.open(lead.id)} className="flex-1 whitespace-nowrap sm:flex-none">
              <CalendarCheck size={18} aria-hidden />
              {visit ? "Change visit" : "Book visit"}
            </Button>
            <Button onClick={() => setReplying(true)} className="w-full whitespace-nowrap sm:w-auto">
              <MessageCircle size={18} aria-hidden />
              Send WhatsApp reply
            </Button>
          </div>
        </div>
        <StageBar status={lead.status} />
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3 xl:grid-cols-6">
          <Fact label="Property">{lead.property}</Fact>
          <Fact label="Area">{lead.area}</Fact>
          <Fact label="Budget">{formatBudget(lead.budget)}</Fact>
          <Fact label="Received">{relativeTime(lead.receivedAt, state.now)}</Fact>
          <Fact label="Source">
            <SourceBadge source={lead.source} />
          </Fact>
          <Fact label="Assigned to">
            <span className="-my-2 block font-sans">
              <AssigneeSelect lead={lead} />
            </span>
          </Fact>
        </dl>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <section aria-labelledby="chat-title" className="card flex flex-col overflow-hidden lg:col-span-2 lg:min-h-[30rem]">
          <h2 id="chat-title" className="border-b border-line px-5 py-4 text-lg font-semibold sm:px-6">
            Conversation
          </h2>
          <div className="flex-1 bg-bg/70 px-5 py-6 sm:px-6">
            <ChatTimeline key={lead.id} lead={lead} now={state.now} />
          </div>
          <div className="border-t border-line p-3 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={() => setReplying(true)}
              className="flex min-h-12 w-full items-center justify-between rounded-[10px] border border-control bg-surface pl-4 pr-3.5 text-left text-[15px] text-muted hover:border-brand-ink"
            >
              Choose a reply for {lead.name.split(" ")[0]}
              <Send size={18} aria-hidden className="text-brand-ink" />
            </button>
          </div>
        </section>
        <div className="space-y-6">
          {visit && <VisitCard visit={visit} onChange={() => booking.open(lead.id)} />}
          <FollowUpCard lead={lead} />
          <NotesCard lead={lead} />
        </div>
      </div>

      <ReplyDialog lead={lead} open={replying} onClose={() => setReplying(false)} />
      {booking.element}
    </>
  );
}
