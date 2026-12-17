"use client";

import { Bot, CheckCheck } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatDayTime } from "@/lib/format";
import type { Lead, Message } from "@/lib/types";

function Bubble({ message, name, now, delay }: { message: Message; name: string; now: number; delay: number }) {
  const incoming = message.from === "lead";
  const auto = message.from === "auto";
  return (
    <motion.li
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 28, delay }}
      className={cn(
        "flex max-w-[88%] flex-col sm:max-w-[75%]",
        incoming ? "origin-left self-start" : "origin-right items-end self-end",
      )}
    >
      <div
        className={cn(
          "rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed wrap-anywhere",
          incoming && "rounded-bl-md border border-line bg-surface",
          auto && "rounded-br-md border border-line bg-brand-soft",
          message.from === "agent" && "rounded-br-md bg-brand text-white",
        )}
      >
        {message.text}
      </div>
      <span className="mt-1 flex items-center gap-1.5 px-1 text-xs text-muted">
        {auto && <Bot size={14} aria-hidden />}
        {incoming ? name.split(" ")[0] : auto ? "Auto-reply" : "You"}, {formatDayTime(message.at, now)}
        {!incoming && <CheckCheck size={14} aria-hidden className="text-brand-ink" />}
      </span>
    </motion.li>
  );
}

export function ChatTimeline({ lead, now }: { lead: Lead; now: number }) {
  // Only messages present on arrival are staggered; new ones appear at once.
  const [initialIds] = useState(() => lead.messages.map((m) => m.id));
  return (
    <ol className="flex flex-col gap-4" aria-live="polite">
      {lead.messages.map((m) => (
        <Bubble key={m.id} message={m} name={lead.name} now={now} delay={Math.max(0, initialIds.indexOf(m.id)) * 0.07} />
      ))}
    </ol>
  );
}
