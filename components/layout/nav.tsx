"use client";

import { CalendarCheck, CalendarClock, House, Inbox, LayoutDashboard, Menu, SquareKanban } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/cn";
import { dueGroup } from "@/lib/format";
import { useStore } from "@/lib/store";

const MAIN_LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Inbox },
  { href: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
  { href: "/pipeline", label: "Pipeline", icon: SquareKanban },
];

/** Phones keep these behind "More", so the four main tabs stay roomy. */
export const MORE_LINKS = [
  { href: "/visits", label: "Site visits", icon: CalendarCheck },
  { href: "/listings", label: "Listings", icon: House },
];

const LINKS = [...MAIN_LINKS, ...MORE_LINKS];

/** What needs attention, shown beside the link. */
function useCounts(): Record<string, { count: number; meaning: string }> {
  const { state } = useStore();
  if (!state) return {};
  return {
    "/leads": { count: state.leads.filter((l) => l.status === "New").length, meaning: "waiting for a reply" },
    "/follow-ups": {
      count: state.followUps.filter((f) => f.doneAt === null && dueGroup(f, state.now) !== "upcoming").length,
      meaning: "due or overdue",
    },
  };
}

const isActive = (path: string | null, href: string) => path !== null && (href === "/" ? path === "/" : path.startsWith(href));

function SideLinks({ path, labelClass }: { path: string | null; labelClass: string }) {
  const counts = useCounts();
  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href);
          const badge = counts[href]?.count ? counts[href] : null;
          return (
            <li key={href}>
              <Link
                href={href}
                title={label}
                aria-label={badge ? `${label}, ${badge.count} ${badge.meaning}` : label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium",
                  active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <Icon size={20} aria-hidden className="shrink-0" />
                <span className={cn("whitespace-nowrap", labelClass)}>{label}</span>
                {badge && (
                  <>
                    <span
                      className={cn(
                        "ml-auto min-w-6 rounded-md bg-accent px-1.5 py-1 text-center text-xs font-semibold leading-none text-[#1b1206]",
                        labelClass,
                      )}
                    >
                      {badge.count}
                    </span>
                    {/* Icon-only sidebar: a dot stands in for the number. */}
                    <span
                      className={cn(
                        "absolute right-2 top-2 size-2 rounded-full bg-accent",
                        labelClass.includes("lg:") && "lg:hidden",
                      )}
                    />
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ActiveMark() {
  return (
    <motion.span
      layoutId="bottom-nav-mark"
      aria-hidden
      className="absolute top-0 h-[3px] w-8 rounded-b-full bg-accent"
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
    />
  );
}

const TAB = "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium -outline-offset-4";

function BottomLinks({ path, onMore }: { path: string | null; onMore: () => void }) {
  const inMore = MORE_LINKS.some((l) => isActive(path, l.href));
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {MAIN_LINKS.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(TAB, active ? "text-brand-ink" : "text-muted")}
              >
                {active && <ActiveMark />}
                <Icon size={22} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={onMore}
            aria-haspopup="dialog"
            className={cn(TAB, inMore ? "text-brand-ink" : "text-muted")}
          >
            {inMore && <ActiveMark />}
            <Menu size={22} aria-hidden />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}

function WithPath({ render }: { render: (path: string | null) => React.ReactNode }) {
  return render(usePathname());
}

// The path isn't known while a lead page is prerendered, so links render unmarked first.
export function SideNav({ labelClass }: { labelClass: string }) {
  return (
    <Suspense fallback={<SideLinks path={null} labelClass={labelClass} />}>
      <WithPath render={(path) => <SideLinks path={path} labelClass={labelClass} />} />
    </Suspense>
  );
}

export function BottomNav({ onMore }: { onMore: () => void }) {
  return (
    <Suspense fallback={<BottomLinks path={null} onMore={onMore} />}>
      <WithPath render={(path) => <BottomLinks path={path} onMore={onMore} />} />
    </Suspense>
  );
}
