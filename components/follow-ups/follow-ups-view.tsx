"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { ListSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { dueGroup, type DueGroup } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { FollowUp } from "@/lib/types";
import { FollowUpItem } from "./follow-up-item";

type SectionId = DueGroup | "done";

const SECTIONS: { id: SectionId; title: string; empty: string; mark: string; count: string }[] = [
  {
    id: "overdue",
    title: "Overdue",
    empty: "Nothing overdue. Well done.",
    mark: "bg-danger",
    count: "bg-danger-soft text-danger-ink",
  },
  { id: "today", title: "Today", empty: "Nothing left for today.", mark: "bg-accent", count: "bg-accent-soft text-accent-ink" },
  {
    id: "upcoming",
    title: "Upcoming",
    empty: "Open a lead to set its next follow-up.",
    mark: "bg-brand",
    count: "bg-brand-soft text-brand-ink",
  },
  {
    id: "done",
    title: "Done",
    empty: "Follow-ups you tick off appear here.",
    mark: "bg-control",
    count: "bg-surface-2 text-muted",
  },
];

/** How long a ticked item stays put, so its check animation can finish. */
const SETTLE_MS = 650;

export function FollowUpsView() {
  const { state, actions } = useStore();
  const [settling, setSettling] = useState<string[]>([]);

  if (!state) {
    return (
      <>
        <PageHeader title="Follow-ups" />
        <ListSkeleton rows={6} />
      </>
    );
  }

  const { leads, followUps, now } = state;

  function toggle(item: FollowUp, name: string) {
    const done = item.doneAt === null;
    setSettling((ids) => [...ids, item.id]);
    actions.setFollowUpDone(item.id, done);
    window.setTimeout(() => setSettling((ids) => ids.filter((id) => id !== item.id)), SETTLE_MS);
    if (done) toast.success(`Follow-up with ${name} done`);
    else toast(`Follow-up with ${name} is open again`);
  }

  function sectionOf(item: FollowUp): SectionId {
    const done = item.doneAt !== null;
    // While settling, keep the item in the section it came from.
    const showAsDone = settling.includes(item.id) ? !done : done;
    return showAsDone ? "done" : dueGroup(item, now);
  }

  const open = followUps.filter((f) => f.doneAt === null).length;

  return (
    <>
      <PageHeader title="Follow-ups" summary={open ? `${open} people to get back to.` : "You are all caught up."} />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        {SECTIONS.map((section) => {
          const items = followUps
            .filter((f) => sectionOf(f) === section.id)
            .sort((a, b) => (section.id === "done" ? (b.doneAt ?? 0) - (a.doneAt ?? 0) : a.dueAt - b.dueAt));
          return (
            <section key={section.id} aria-labelledby={`${section.id}-title`} className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-line px-5 py-4">
                <span aria-hidden className={cn("size-3 rounded-[3px]", section.mark)} />
                <h2 id={`${section.id}-title`} className="text-lg font-semibold">
                  {section.title}
                </h2>
                <span className={cn("ml-auto min-w-7 rounded-md px-2 py-1 text-center text-xs font-semibold", section.count)}>
                  {items.length}
                </span>
              </div>
              <ul className="relative">
                <AnimatePresence mode="popLayout">
                  {items.map((item, i) => {
                    const lead = leads.find((l) => l.id === item.leadId);
                    if (!lead) return null;
                    return (
                      <FollowUpItem
                        key={item.id}
                        item={item}
                        lead={lead}
                        now={now}
                        index={i}
                        onToggle={() => toggle(item, lead.name)}
                      />
                    );
                  })}
                </AnimatePresence>
              </ul>
              {items.length === 0 && <p className="px-5 py-6 text-sm text-muted">{section.empty}</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
