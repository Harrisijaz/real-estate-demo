"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useStore } from "@/lib/store";

const AUTO_REPLY_DELAY = 2000;

export function useSimulateLead() {
  const { actions } = useStore();
  const router = useRouter();
  return () => {
    const lead = actions.addRandomLead();
    if (!lead) return;
    toast(`New lead from ${lead.source} — ${lead.name}, ${lead.property}, ${lead.area}`);
    window.setTimeout(() => {
      if (!actions.sendAutoReply(lead.id)) return;
      toast("Auto-reply sent ✓", {
        action: { label: "View chat", onClick: () => router.push(`/leads/${lead.id}`) },
      });
    }, AUTO_REPLY_DELAY);
  };
}
