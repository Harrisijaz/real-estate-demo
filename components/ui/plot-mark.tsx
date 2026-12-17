import { Building2, Store } from "lucide-react";
import { cn } from "@/lib/cn";
import { plotUnits } from "@/lib/format";
import type { Lead } from "@/lib/types";
import { PLOT_STYLES } from "./badge";

const FOOTPRINT = { 1: "w-1/2 h-1/2", 2: "w-full h-1/2", 4: "size-full" };

/** A lead as a small plot: footprint shows the size, colour shows the status. */
export function PlotMark({ lead, large = false }: { lead: Lead; large?: boolean }) {
  const Icon = lead.property === "Apartment" ? Building2 : lead.property === "Commercial shop" ? Store : null;
  const fill = PLOT_STYLES[lead.status];
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-end rounded-lg border border-line bg-surface-2",
        large ? "size-16 p-2" : "size-10 p-[5px]",
      )}
    >
      {Icon ? (
        <span className={cn("flex size-full items-center justify-center rounded-[3px]", fill)}>
          <Icon size={large ? 26 : 16} />
        </span>
      ) : (
        <span className={cn("rounded-[3px]", FOOTPRINT[plotUnits(lead.property)], fill)} />
      )}
    </span>
  );
}
