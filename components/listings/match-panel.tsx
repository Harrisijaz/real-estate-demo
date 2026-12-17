"use client";

import { Check, Send } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { toast } from "sonner";
import { Avatar } from "@/components/team/avatar";
import { Button } from "@/components/ui/button";
import { PlotMark } from "@/components/ui/plot-mark";
import { hasListing } from "@/lib/data";
import { formatBudget, plural } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Lead, Listing } from "@/lib/types";

export function MatchPanel({ listing, matches }: { listing: Listing; matches: Lead[] }) {
  const { actions } = useStore();
  const waiting = matches.filter((l) => !hasListing(listing, l));

  function send() {
    const undo = actions.sendListing(
      listing,
      waiting.map((l) => l.id),
    );
    toast.success(`Listing sent to ${plural(waiting.length, "client")} on WhatsApp (demo)`, {
      action: { label: "Undo", onClick: undo },
    });
  }

  if (matches.length === 0) {
    return (
      <p className="px-5 py-6 text-sm text-muted">
        No open lead has the area and budget for this one yet. It will match as new leads come in.
      </p>
    );
  }

  return (
    <>
      <ul>
        {matches.map((lead, i) => (
          <motion.li
            key={lead.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 320, damping: 28 }}
            className="border-t border-line"
          >
            <Link
              href={`/leads/${lead.id}`}
              className="flex items-center gap-3 bg-accent-soft px-5 py-3 -outline-offset-2 hover:brightness-97"
            >
              <PlotMark lead={lead} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[15px] font-medium">
                  {lead.name}
                  <Avatar agent={lead.assignedTo} small />
                </span>
                <span className="block text-[13px] text-muted">
                  Wants {lead.property}, {lead.area}
                </span>
              </span>
              <span className="text-right">
                <span className="block whitespace-nowrap font-display text-[15px] font-semibold">
                  {formatBudget(lead.budget)}
                </span>
                {hasListing(listing, lead) && (
                  <span className="flex items-center justify-end gap-1 text-[13px] font-medium text-brand-ink">
                    <Check size={14} aria-hidden />
                    Sent
                  </span>
                )}
              </span>
            </Link>
          </motion.li>
        ))}
      </ul>
      <div className="border-t border-line p-4">
        <Button className="w-full" onClick={send} disabled={waiting.length === 0}>
          {waiting.length === 0 ? <Check size={18} aria-hidden /> : <Send size={18} aria-hidden />}
          {waiting.length === 0 ? "Sent to all matches" : "Send to all matches"}
        </Button>
      </div>
    </>
  );
}
