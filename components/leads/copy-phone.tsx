"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function CopyPhone({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      toast.success(`Copied ${phone}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Your browser blocked copying. Select the number and copy it.");
    }
  }
  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy phone number ${phone}`}
      className="-ml-2 inline-flex min-h-11 select-text items-center gap-2 rounded-lg px-2 text-[15px] tabular-nums text-muted hover:bg-surface-2 hover:text-fg"
    >
      {phone}
      <Icon size={16} aria-hidden />
    </button>
  );
}
