"use client";

import { CalendarClock, Handshake, MessageCircleWarning, Plus, UserPlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { daysBetween, dueGroup, formatBudget, greeting, isLate, isSameMonth, waitingFor } from "@/lib/format";
import { useStore } from "@/lib/store";
import { DueToday } from "./due-today";
import { LeadsPerAgent } from "./leads-per-agent";
import { NextVisits } from "./next-visits";
import { RecentLeads } from "./recent-leads";
import { SocietyMap } from "./society-map";
import { SourceChart } from "./source-chart";
import { StatCard } from "./stat-card";
import { useSimulateLead } from "./use-simulate-lead";

export function DashboardView() {
  const { state } = useStore();
  const simulate = useSimulateLead();
  if (!state) return <DashboardSkeleton />;

  const { leads, followUps, visits, now, lastAddedId } = state;
  const sorted = [...leads].sort((a, b) => b.receivedAt - a.receivedAt);
  const today = leads.filter((l) => daysBetween(l.receivedAt, now) === 0);
  const waiting = sorted.filter((l) => l.status === "New");
  const late = waiting.filter((l) => isLate(l, now));
  const longest = late.at(-1);
  const open = followUps.filter((f) => f.doneAt === null);
  const dueToday = open.filter((f) => dueGroup(f, now) === "today");
  const overdue = open.filter((f) => dueGroup(f, now) === "overdue").length;
  const nextVisits = visits.filter((v) => v.at > now).sort((a, b) => a.at - b.at);
  const deals = leads.filter((l) => l.status === "Deal closed" && isSameMonth(l.statusChangedAt, now));
  const dealValue = deals.reduce((sum, l) => sum + l.budget, 0);

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, Haris`}
        summary={
          longest ? (
            <>
              <Link
                href={`/leads/${longest.id}`}
                className="font-medium text-fg underline decoration-control underline-offset-4 hover:decoration-brand-ink"
              >
                {longest.name}
              </Link>{" "}
              has waited {waitingFor(longest.receivedAt, now)} for a reply.
            </>
          ) : (
            "Every lead has had a reply within the hour."
          )
        }
      >
        <Button size="lg" variant="accent" onClick={simulate} className="w-full sm:w-auto">
          <Plus size={20} aria-hidden />
          Simulate new lead
        </Button>
      </PageHeader>

      <div className="space-y-6">
        {/* One panel with hairline gaps, so the four figures read as a set. */}
        <div className="card grid grid-cols-2 gap-px overflow-hidden bg-line! xl:grid-cols-4">
          <StatCard
            label="New leads today"
            value={today.length}
            detail={`of ${leads.length} in total`}
            href="/leads"
            icon={UserPlus}
            tone="brand"
          />
          <StatCard
            label="Waiting for reply"
            value={waiting.length}
            detail={`${late.length} over an hour`}
            href="/leads?status=New"
            icon={MessageCircleWarning}
            tone="danger"
          />
          <StatCard
            label="Follow-ups due today"
            value={dueToday.length}
            detail={`${overdue} more overdue`}
            href="/follow-ups"
            icon={CalendarClock}
            tone="accent"
          />
          <StatCard
            label="Deals this month"
            value={deals.length}
            detail={deals.length ? `Worth ${formatBudget(dealValue)}` : "None closed yet"}
            href="/leads?status=Deal+closed"
            icon={Handshake}
            tone="success"
          />
        </div>

        <SocietyMap leads={sorted} now={now} lastAddedId={lastAddedId} />

        <div className="grid items-start gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <section aria-labelledby="recent-title" className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line py-2 pl-5 pr-3">
                <h2 id="recent-title" className="text-lg font-semibold">
                  Recent leads
                </h2>
                <Link
                  href="/leads"
                  className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-brand-ink hover:underline"
                >
                  See all leads
                </Link>
              </div>
              <RecentLeads leads={sorted.slice(0, 5)} now={now} lastAddedId={lastAddedId} />
            </section>
            <div className="grid gap-6 md:grid-cols-2">
              <LeadsPerAgent leads={leads} now={now} />
              <section aria-labelledby="source-title" className="card p-5">
                <h2 id="source-title" className="mb-4 text-lg font-semibold">
                  Leads by source
                </h2>
                <SourceChart leads={leads} />
              </section>
            </div>
          </div>

          <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-1">
            <DueToday items={dueToday} leads={leads} />
            <NextVisits visits={nextVisits} leads={leads} now={now} />
          </div>
        </div>
      </div>
    </>
  );
}
