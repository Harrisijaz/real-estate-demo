"use client";

import { PanelLeftClose, PanelLeftOpen, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { useTheme } from "next-themes";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { formatToday } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useSidebar } from "@/lib/use-sidebar";
import { Logo } from "./logo";
import { BottomNav, MORE_LINKS, SideNav } from "./nav";
import { ThemeToggle } from "./theme-toggle";
import { useReset } from "./use-reset";

const CONTACT = "Digital_Era · 0318 4506435";

function DemoPill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-md bg-accent-soft px-2.5 py-1.5 text-xs font-medium leading-none text-accent-ink",
        className,
      )}
    >
      Demo · sample data
    </span>
  );
}

function Today() {
  const { state } = useStore();
  return <p className="min-h-6 text-sm text-muted">{state && formatToday(state.now)}</p>;
}

function Sidebar() {
  const { collapsed, toggle } = useSidebar();
  const reset = useReset();
  // Tablet is always icon-only; desktop shows labels unless collapsed.
  const label = collapsed ? "hidden" : "hidden lg:inline";

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col overflow-hidden rail p-4 transition-[width] duration-200 md:flex",
        !collapsed && "lg:w-60",
      )}
    >
      <div className={cn("mb-6 flex items-center", collapsed ? "flex-col gap-2" : "justify-center lg:justify-between")}>
        <div className={cn(!collapsed && "lg:hidden")}>
          <Logo compact className="min-w-11 justify-center" />
        </div>
        {!collapsed && (
          <div className="hidden pl-2 lg:block">
            <Logo />
          </div>
        )}
        <div className="hidden lg:block">
          <IconButton label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} onClick={toggle}>
            {collapsed ? <PanelLeftOpen size={20} aria-hidden /> : <PanelLeftClose size={20} aria-hidden />}
          </IconButton>
        </div>
      </div>

      <SideNav labelClass={label} />

      <div className="mt-auto space-y-1">
        <button
          type="button"
          onClick={reset}
          aria-label="Reset demo data"
          title="Reset demo data"
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg"
        >
          <RotateCcw size={20} aria-hidden className="shrink-0" />
          <span className={cn("whitespace-nowrap", label)}>Reset demo data</span>
        </button>
        <ThemeToggle labelClass={label} className="w-full justify-start! px-3" />
        <p
          className={cn(
            "whitespace-nowrap border-t border-line px-3 pt-3 text-xs text-muted",
            collapsed ? "hidden" : "hidden lg:block",
          )}
        >
          {CONTACT}
        </p>
      </div>
    </aside>
  );
}

function MobileBar() {
  return (
    <header className="rail sticky top-0 z-40 flex h-14 items-center pl-4 pr-1 md:hidden">
      <Logo className="mr-auto" />
      <DemoPill className="px-2! text-[11px]!" />
      <ThemeToggle />
    </header>
  );
}

/** Bottom tabs plus the window behind "More". */
function MobileNav() {
  const [open, setOpen] = useState(false);
  const reset = useReset();
  return (
    <>
      <BottomNav onMore={() => setOpen(true)} />
      <Dialog open={open} onClose={() => setOpen(false)} title="More">
        <nav aria-label="More pages" className="grid grid-cols-2 gap-3">
          {MORE_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex min-h-24 flex-col justify-between rounded-xl bg-brand-soft p-4 text-[15px] font-semibold text-brand-ink"
            >
              <Icon size={24} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 text-sm text-muted">Put the original sample data back. You can undo this.</p>
        <Button
          variant="secondary"
          className="mt-3 w-full"
          onClick={() => {
            setOpen(false);
            reset();
          }}
        >
          <RotateCcw size={18} aria-hidden />
          Reset demo data
        </Button>
        <p className="mt-5 border-t border-line pt-4 text-center text-xs text-muted">{CONTACT}</p>
      </Dialog>
    </>
  );
}

function Toasts() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      mobileOffset={{ bottom: "calc(76px + env(safe-area-inset-bottom))", left: 16, right: 16 }}
      toastOptions={{
        style: {
          background: "var(--surface)",
          color: "var(--fg)",
          borderColor: "var(--line)",
          borderRadius: 12,
          fontFamily: "inherit",
          fontSize: 14,
        },
        actionButtonStyle: { background: "var(--brand)", color: "#fff", height: 32, padding: "0 12px", borderRadius: 8 },
      }}
    />
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();
  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-2 z-50 -translate-y-20 rounded-xl bg-brand px-4 py-3 text-sm font-medium text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <Sidebar />
      <MobileBar />
      <div className={cn("transition-[padding] duration-200 md:pl-[76px]", !collapsed && "lg:pl-60")}>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-[1320px] px-4 pb-28 pt-5 outline-none md:px-6 md:pb-12 md:pt-5 xl:px-8"
        >
          <div className="mb-4 hidden items-center justify-between md:flex">
            <Today />
            <DemoPill />
          </div>
          {children}
        </main>
      </div>
      <MobileNav />
      <Toasts />
    </>
  );
}
