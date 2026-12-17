"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Avatar } from "@/components/team/avatar";
import { isLate, plural } from "@/lib/format";
import { AGENTS, ME, type Lead } from "@/lib/types";

/** Owner's view of how the work is shared out. */
export function LeadsPerAgent({ leads, now }: { leads: Lead[]; now: number }) {
  const rows = AGENTS.map((agent) => {
    const mine = leads.filter((l) => l.assignedTo === agent);
    return { agent, count: mine.length, late: mine.filter((l) => isLate(l, now)).length };
  });
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <section aria-labelledby="agents-title" className="card p-5">
      <h2 id="agents-title" className="mb-2 text-lg font-semibold">
        Leads per agent
      </h2>
      <ul className="-mx-2">
        {rows.map(({ agent, count, late }) => (
          <li key={agent}>
            <Link
              href={`/leads?agent=${agent}`}
              className="flex min-h-11 items-center gap-3 rounded-[10px] px-2 py-1 hover:bg-surface-2"
            >
              <Avatar agent={agent} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium">
                    {agent}
                    {agent === ME && <span className="font-normal text-muted"> (you)</span>}
                  </span>
                  <span className="text-[13px]">
                    {late > 0 && <span className="mr-2 text-danger-ink">{late} late</span>}
                    <span className="font-semibold tabular-nums">{count}</span>
                    <span className="sr-only"> {plural(count, "lead").split(" ")[1]}</span>
                  </span>
                </span>
                <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-[2px] bg-surface-2">
                  <motion.span
                    className="block h-full rounded-[2px] bg-brand-ink"
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / max) * 100}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
