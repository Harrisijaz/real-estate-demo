"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { REPLY_TEMPLATES } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { Lead } from "@/lib/types";

export function ReplyDialog({ lead, open, onClose }: { lead: Lead; open: boolean; onClose: () => void }) {
  const { actions } = useStore();
  const [selected, setSelected] = useState(REPLY_TEMPLATES[0].id);
  const template = REPLY_TEMPLATES.find((t) => t.id === selected) ?? REPLY_TEMPLATES[0];

  function send() {
    const wasNew = lead.status === "New";
    actions.sendReply(lead.id, template.text(lead));
    onClose();
    toast.success("Reply added to the chat", {
      description: wasNew ? `${lead.name} is now Contacted.` : "This is a demo, so nothing was sent on WhatsApp.",
    });
  }

  return (
    <Dialog open={open} onClose={onClose} title={`Reply to ${lead.name}`}>
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm text-muted">Pick a message. Nothing is really sent in this demo.</legend>
        {REPLY_TEMPLATES.map((t) => (
          <label
            key={t.id}
            className={cn(
              "flex cursor-pointer gap-3 rounded-xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-ink",
              t.id === selected ? "border-brand-ink bg-brand-soft" : "border-line hover:border-control",
            )}
          >
            <input
              type="radio"
              name="template"
              value={t.id}
              checked={t.id === selected}
              onChange={() => setSelected(t.id)}
              className="mt-0.5 size-5 shrink-0 accent-brand-ink outline-none"
            />
            <span>
              <span className="block text-sm font-semibold">{t.label}</span>
              <span className="mt-1 block text-sm leading-relaxed text-muted">{t.text(lead)}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={send}>
          <Send size={18} aria-hidden />
          Send reply
        </Button>
      </div>
    </Dialog>
  );
}
