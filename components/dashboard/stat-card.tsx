import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { CountUp } from "@/components/ui/count-up";
import { cn } from "@/lib/cn";

const TONES = {
  brand: "text-brand-ink",
  danger: "text-danger-ink",
  accent: "text-accent-ink",
  success: "text-success-ink",
};

export function StatCard({
  label,
  value,
  detail,
  href,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  detail: string;
  href: string;
  icon: LucideIcon;
  tone: keyof typeof TONES;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col bg-surface p-4 -outline-offset-2 transition-colors duration-150 hover:bg-surface-2 sm:px-6 sm:py-5"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-muted">
        <Icon size={17} aria-hidden className={cn("hidden shrink-0 sm:block", TONES[tone])} />
        {label}
      </span>
      <span className="mt-auto flex flex-wrap items-baseline gap-x-3 pt-2">
        <span className="block min-w-7 font-display text-[40px] font-bold leading-none tracking-tight tabular-nums sm:text-5xl">
          <CountUp value={value} />
        </span>
        <span className={cn("text-[13px] font-medium", TONES[tone])}>{detail}</span>
      </span>
    </Link>
  );
}
