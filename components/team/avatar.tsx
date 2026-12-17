import { cn } from "@/lib/cn";
import type { Agent } from "@/lib/types";

/** Kept apart from the status colours, so a person never reads as a status. */
const COLORS: Record<Agent, string> = {
  Haris: "bg-[#3f5660]",
  Usman: "bg-[#8a5a2b]",
  Ayesha: "bg-[#a83a65]",
  Bilal: "bg-[#5b6b2f]",
};

export function Avatar({ agent, small = false }: { agent: Agent; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold leading-none text-white",
        small ? "size-6 text-[11px]" : "size-8 text-[13px]",
        COLORS[agent],
      )}
    >
      {agent[0]}
    </span>
  );
}
