"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { AGENTS, ME, type Agent, type Lead } from "@/lib/types";
import { Avatar } from "./avatar";

const MENU_WIDTH = 208;
const MENU_HEIGHT = AGENTS.length * 44 + 12;

/** "Assigned to" menu. A native popover, so tables and cards never clip it. */
export function AssigneeSelect({ lead, compact = false }: { lead: Lead; compact?: boolean }) {
  const { actions } = useStore();
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  function place() {
    const at = button.current?.getBoundingClientRect();
    const el = menu.current;
    if (!at || !el) return;
    const below = at.bottom + 6 + MENU_HEIGHT < window.innerHeight;
    el.style.left = `${Math.max(8, Math.min(at.left, window.innerWidth - MENU_WIDTH - 8))}px`;
    el.style.top = `${below ? at.bottom + 6 : at.top - MENU_HEIGHT - 6}px`;
  }

  function choose(agent: Agent) {
    menu.current?.hidePopover();
    button.current?.focus();
    if (agent === lead.assignedTo) return;
    actions.assign(lead.id, agent);
    toast.success(`${lead.name} assigned to ${agent === ME ? "you" : agent}`);
  }

  function onKeyDown(e: KeyboardEvent) {
    const items = [...(menu.current?.querySelectorAll("button") ?? [])];
    const current = items.findIndex((b) => b === document.activeElement);
    const next = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: (current - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    items[next]?.focus();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        popoverTarget={id}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Assigned to ${lead.assignedTo}. Change who looks after ${lead.name}`}
        title={`Assigned to ${lead.assignedTo}`}
        className={cn(
          "relative z-10 inline-flex items-center rounded-[10px] text-sm font-medium",
          compact ? "size-11 justify-center hover:bg-surface-2" : "-ml-1.5 min-h-11 gap-2.5 pl-1.5 pr-3 hover:bg-surface-2",
        )}
      >
        <Avatar agent={lead.assignedTo} />
        {!compact && (
          <>
            {lead.assignedTo}
            <ChevronDown size={16} aria-hidden className="text-muted" />
          </>
        )}
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        role="menu"
        aria-label={`Assign ${lead.name} to`}
        onBeforeToggle={(e) => {
          const opening = e.newState === "open";
          if (opening) {
            place();
            window.addEventListener("scroll", () => menu.current?.hidePopover(), { once: true });
          }
          setOpen(opening);
        }}
        onToggle={(e) => {
          if (e.newState === "open")
            menu.current?.querySelector<HTMLElement>("[aria-checked=true]")?.focus({ preventScroll: true });
        }}
        onKeyDown={onKeyDown}
        style={{ width: MENU_WIDTH }}
        className="fixed inset-auto m-0 rounded-xl border border-line bg-surface p-1.5 text-fg shadow-[0_16px_40px_rgb(4_20_22/0.2)]"
      >
        {open &&
          AGENTS.map((agent) => (
            <button
              key={agent}
              type="button"
              role="menuitemradio"
              aria-checked={agent === lead.assignedTo}
              tabIndex={-1}
              onClick={() => choose(agent)}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm font-medium -outline-offset-2 hover:bg-surface-2"
            >
              <Avatar agent={agent} />
              <span className="flex-1">
                {agent}
                {agent === ME && <span className="font-normal text-muted"> (you)</span>}
              </span>
              {agent === lead.assignedTo && <Check size={16} aria-hidden className="text-brand-ink" />}
            </button>
          ))}
      </div>
    </>
  );
}
