"use client";

import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";
import { Avatar } from "@/components/team/avatar";
import { LateTag, SourceBadge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { formatBudget, isLate } from "@/lib/format";
import type { Lead } from "@/lib/types";

type FaceProps = {
  lead: Lead;
  now: number;
  overlay?: boolean;
  handleRef?: Ref<HTMLButtonElement>;
  handleProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
};

export function PipelineCardFace({ lead, now, overlay, handleRef, handleProps }: FaceProps) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-surface p-3.5",
        overlay ? "rotate-2 cursor-grabbing border-brand-ink shadow-[0_16px_40px_rgb(4_20_22/0.28)]" : "border-line",
      )}
    >
      <div className="flex items-start justify-between gap-1">
        <Link
          href={`/leads/${lead.id}`}
          draggable={false}
          className="-mb-3 -mt-2.5 inline-flex min-h-11 flex-1 items-center text-[15px] leading-tight font-medium hover:text-brand-ink hover:underline"
        >
          {lead.name}
        </Link>
        <button
          ref={handleRef}
          type="button"
          className="-mr-2.5 -mt-2.5 -mb-3 inline-flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted hover:text-fg"
          {...handleProps}
          aria-label={`Move ${lead.name}`}
        >
          <GripVertical size={18} aria-hidden />
        </button>
      </div>
      <p className="text-[13px] text-muted">
        {lead.property}, {lead.area}
      </p>
      <div className="relative mt-2 flex items-center justify-between">
        <p className="font-display text-[17px] font-semibold">{formatBudget(lead.budget)}</p>
        <span title={`Assigned to ${lead.assignedTo}`} className="relative">
          <Avatar agent={lead.assignedTo} small />
          <span className="sr-only">Assigned to {lead.assignedTo}</span>
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <SourceBadge source={lead.source} />
        {isLate(lead, now) && <LateTag />}
      </div>
    </div>
  );
}

export function PipelineCard({ lead, now }: { lead: Lead; now: number }) {
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging } = useDraggable({ id: lead.id });
  // The whole card can be dragged by mouse or touch; the grip also takes the keyboard.
  const pointer = {
    onMouseDown: listeners?.onMouseDown as React.MouseEventHandler | undefined,
    onTouchStart: listeners?.onTouchStart as React.TouchEventHandler | undefined,
  };
  return (
    <div
      ref={setNodeRef}
      {...pointer}
      className={cn("cursor-grab touch-manipulation select-none [-webkit-touch-callout:none]", isDragging && "opacity-35")}
    >
      <PipelineCardFace
        lead={lead}
        now={now}
        handleRef={setActivatorNodeRef}
        handleProps={{ ...attributes, onKeyDown: listeners?.onKeyDown as React.KeyboardEventHandler | undefined }}
      />
    </div>
  );
}
