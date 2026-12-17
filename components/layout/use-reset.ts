"use client";

import { toast } from "sonner";
import { useStore } from "@/lib/store";

export function useReset() {
  const { actions } = useStore();
  return () => {
    const before = actions.reset();
    if (!before) return;
    toast.success("Demo data reset to the original 20 leads", {
      action: { label: "Undo", onClick: () => actions.restore(before) },
    });
  };
}
