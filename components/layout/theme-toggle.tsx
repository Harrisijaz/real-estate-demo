"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

const noop = () => () => {};

export function ThemeToggle({ labelClass, className }: { labelClass?: string; className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // The server can't know the theme, so the icon appears after hydration.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const dark = mounted && resolvedTheme === "dark";
  const label = !mounted ? "Switch theme" : dark ? "Dark mode, switch to light" : "Light mode, switch to dark";
  const Icon = dark ? Moon : Sun;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-xl text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg",
        className,
      )}
    >
      <span className="relative inline-flex size-5 shrink-0">
        <AnimatePresence initial={false}>
          {mounted && (
            <motion.span
              key={dark ? "moon" : "sun"}
              className="absolute inset-0"
              initial={{ rotate: -120, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 120, scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <Icon size={20} aria-hidden />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      {labelClass && <span className={cn("whitespace-nowrap", labelClass)}>{dark ? "Dark mode" : "Light mode"}</span>}
    </button>
  );
}
