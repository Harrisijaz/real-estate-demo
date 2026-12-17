"use client";

import { Search, SearchX, X } from "lucide-react";
import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/team/avatar";
import { Button } from "@/components/ui/button";
import { FilterChips } from "@/components/ui/filter-chips";
import { PageHeader } from "@/components/ui/page-header";
import { ListSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { isLate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { AGENTS, ME, SOURCES, STATUSES, type Agent, type Source, type Status } from "@/lib/types";
import { LeadCard } from "./lead-card";
import { LeadTable } from "./lead-table";

/** Mine or everyone's. Another agent's leads, opened from the dashboard, show as a chip. */
function ScopeSwitch({
  agent,
  counts,
  onChange,
}: {
  agent: Agent | "All";
  counts: { mine: number; all: number };
  onChange: (agent: Agent | "All") => void;
}) {
  const options = [
    { value: ME, label: "My leads", count: counts.mine },
    { value: "All" as const, label: "All leads", count: counts.all },
  ];
  return (
    <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
      {agent !== "All" && agent !== ME && (
        <button
          type="button"
          onClick={() => onChange("All")}
          className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-accent-soft pl-2 pr-3 text-sm font-medium text-accent-ink"
        >
          <Avatar agent={agent} small />
          {agent}&apos;s leads
          <X size={16} aria-label="Remove filter" />
        </button>
      )}
      <div role="group" aria-label="Whose leads" className="grid w-full grid-cols-2 rounded-xl bg-surface-2 p-1 sm:w-auto">
        {options.map((o) => {
          const active = agent === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={cn(
                "relative min-h-11 whitespace-nowrap rounded-[9px] px-4 text-sm font-medium",
                active ? "text-fg" : "text-muted hover:text-fg",
              )}
            >
              {active && (
                <motion.span
                  layoutId="lead-scope"
                  aria-hidden
                  className="absolute inset-0 rounded-[9px] border border-line bg-surface"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <span className="relative">
                {o.label} <span className="ml-1 tabular-nums text-muted">{o.count}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LeadsView() {
  const { state } = useStore();
  const params = useSearchParams();
  const [search, setSearch] = useState("");

  // Filters live in the URL, so Back and the dashboard cards keep them.
  const source: Source | "All" = SOURCES.find((s) => s === params.get("source")) ?? "All";
  const status: Status | "All" = STATUSES.find((s) => s === params.get("status")) ?? "All";

  const agent: Agent | "All" = AGENTS.find((a) => a === params.get("agent")) ?? "All";

  function setParam(key: "source" | "status" | "agent", value: string) {
    const next = new URLSearchParams(params.toString());
    if (value === "All") next.delete(key);
    else next.set(key, value);
    const query = next.toString();
    window.history.replaceState(null, "", query ? `/leads?${query}` : "/leads");
  }

  function clearAll() {
    setSearch("");
    window.history.replaceState(null, "", "/leads");
  }

  if (!state) {
    return (
      <>
        <PageHeader title="Leads" />
        <ListSkeleton />
      </>
    );
  }

  const { leads: everyone, now } = state;
  const leads = agent === "All" ? everyone : everyone.filter((l) => l.assignedTo === agent);
  const text = search.trim().toLowerCase();
  const digits = text.replace(/\D/g, "");
  const results = leads
    .filter(
      (l) =>
        (source === "All" || l.source === source) &&
        (status === "All" || l.status === status) &&
        (text === "" || l.name.toLowerCase().includes(text) || (digits !== "" && l.phone.replace(/\D/g, "").includes(digits))),
    )
    .sort((a, b) => b.receivedAt - a.receivedAt);
  const late = leads.filter((l) => isLate(l, now)).length;

  return (
    <>
      <PageHeader
        title="Leads"
        summary={
          late ? `${late} ${late === 1 ? "lead has" : "leads have"} waited more than an hour.` : "No one is waiting too long."
        }
      >
        <ScopeSwitch
          agent={agent}
          counts={{ mine: everyone.filter((l) => l.assignedTo === ME).length, all: everyone.length }}
          onChange={(a) => setParam("agent", a)}
        />
      </PageHeader>

      <div className="mb-5 space-y-2">
        <div className="relative mb-3 max-w-md">
          <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone"
            aria-label="Search by name or phone"
            className="h-12 w-full rounded-xl border border-control bg-surface pl-11 pr-4 text-base placeholder:text-muted sm:text-sm"
          />
        </div>
        <FilterChips
          label="Source"
          options={SOURCES}
          value={source}
          counts={(s) => leads.filter((l) => l.source === s).length}
          onChange={(v) => setParam("source", v)}
        />
        <FilterChips
          label="Status"
          options={STATUSES}
          value={status}
          counts={(s) => leads.filter((l) => l.status === s).length}
          onChange={(v) => setParam("status", v)}
        />
      </div>

      <p aria-live="polite" className="mb-3 text-sm text-muted">
        {results.length === leads.length ? `${leads.length} leads` : `${results.length} of ${leads.length} leads`}
      </p>

      {results.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card flex flex-col items-center px-6 py-14 text-center"
        >
          <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-2 text-muted">
            <SearchX size={22} aria-hidden />
          </span>
          <h2 className="text-lg font-semibold">No leads match</h2>
          <p className="mb-5 mt-1 max-w-xs text-sm text-muted">
            Try a shorter name, or clear the filters to see all {everyone.length} leads.
          </p>
          <Button variant="secondary" onClick={clearAll}>
            Clear search and filters
          </Button>
        </motion.div>
      ) : (
        <>
          <div className="hidden lg:block">
            <LeadTable leads={results} now={now} />
          </div>
          <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
            {results.map((lead, i) => (
              <motion.li
                key={lead.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 10) * 0.035, duration: 0.25 }}
              >
                <LeadCard lead={lead} now={now} />
              </motion.li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
