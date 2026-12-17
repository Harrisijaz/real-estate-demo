"use client";

import { Maximize2, MapPin, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { LISTINGS, matchLeads } from "@/lib/data";
import { formatBudget, plural } from "@/lib/format";
import { useStore } from "@/lib/store";
import { ListingPicture } from "./listing-picture";
import { MatchPanel } from "./match-panel";

export function ListingsView() {
  const { state } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!state) {
    return (
      <>
        <PageHeader title="Listings" />
        <div role="status" aria-label="Loading" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {LISTINGS.map((l) => (
            <Skeleton key={l.id} className="h-80 rounded-2xl" />
          ))}
        </div>
      </>
    );
  }

  const open = LISTINGS.find((l) => l.id === openId);
  const openMatches = open ? matchLeads(open, state.leads) : [];

  return (
    <>
      <PageHeader title="Listings" summary="Find out which of your clients each property suits." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <ul className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {LISTINGS.map((listing, i) => {
            const active = listing.id === openId;
            const count = matchLeads(listing, state.leads).length;
            return (
              <motion.li
                key={listing.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
                className={cn("card overflow-hidden transition-shadow duration-200", active && "ring-2 ring-accent")}
              >
                <div className="relative">
                  <ListingPicture listing={listing} />
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 20 }}
                        className="absolute right-3 top-3 rounded-md bg-accent px-2.5 py-1.5 text-[13px] font-semibold leading-none text-[#1b1206]"
                      >
                        {plural(count, "match", "matches")}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-lg font-semibold">{listing.property}</h2>
                    <p className="whitespace-nowrap font-display text-xl font-bold tracking-tight">
                      {formatBudget(listing.price)}
                    </p>
                  </div>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={15} aria-hidden />
                      {listing.area}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Maximize2 size={15} aria-hidden />
                      {listing.size}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted">{listing.detail}</p>
                  <Button
                    variant={active ? "secondary" : "primary"}
                    className="mt-4 w-full"
                    aria-expanded={active}
                    onClick={() => setOpenId(active ? null : listing.id)}
                  >
                    <Users size={18} aria-hidden />
                    {active ? "Hide matching clients" : "Find matching clients"}
                  </Button>
                </div>
                {/* Phones and tablets open the list in place; wide screens use the side panel. */}
                {active && (
                  <div className="lg:hidden">
                    <MatchPanel listing={listing} matches={openMatches} />
                  </div>
                )}
              </motion.li>
            );
          })}
        </ul>

        <section aria-labelledby="matches-title" aria-live="polite" className="card sticky top-6 hidden overflow-hidden lg:block">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="matches-title" className="text-lg font-semibold">
                Matching clients
              </h2>
              {open && (
                <motion.span
                  key={open.id}
                  initial={{ scale: 0.4 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  className="min-w-7 rounded-md bg-accent px-2 py-1 text-center text-xs font-semibold text-[#1b1206]"
                >
                  {openMatches.length}
                </motion.span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted">
              {open
                ? `${open.property}, ${open.area}, ${formatBudget(open.price)}`
                : "Choose Find matching clients on a property. Clients in that area who can afford it show up here."}
            </p>
          </div>
          {open && <MatchPanel key={open.id} listing={open} matches={openMatches} />}
        </section>
      </div>
      <p className="mt-6 text-[13px] text-muted">
        Example photos from Unsplash by {[...new Set(LISTINGS.map((l) => l.photo.by))].join(", ")}. They do not show the listed
        properties.
      </p>
    </>
  );
}
