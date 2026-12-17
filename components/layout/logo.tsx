import Link from "next/link";
import { cn } from "@/lib/cn";

/** Full wordmark, or just "D_" where the sidebar is icon-only. */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Digital_Era, go to dashboard"
      className={cn("inline-flex min-h-11 items-center rounded-lg font-display text-xl font-bold tracking-tight", className)}
    >
      {compact ? "D" : "Digital"}
      <span className="text-accent">_</span>
      {!compact && "Era"}
    </Link>
  );
}
