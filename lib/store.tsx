"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import {
  agentFor,
  autoReplyText,
  createDemoData,
  createRandomLead,
  createVisits,
  hasListing,
  listingMessageId,
  listingText,
} from "./data";
import { addDays, daysBetween, MINUTE, noonInDays } from "./format";
import {
  AGENTS,
  type Agent,
  type DemoData,
  type FollowUp,
  type Lead,
  type Listing,
  type Message,
  type Status,
  type Visit,
} from "./types";

const DATA_KEY = "digital-era:data:v1";
const SEEN_KEY = "digital-era:last-seen";
const SKELETON_MS = 400;
const TICK_MS = 15_000;
const STALE_AFTER = 30 * MINUTE;

type Snapshot = DemoData & {
  /** Current time, refreshed every few seconds so labels stay right. */
  now: number;
  lastAddedId: string | null;
};

let snapshot: Snapshot | null = null;
let started = false;
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked or full. The demo still works for this visit.
  }
}

function parse(raw: string | null): DemoData | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<DemoData>;
    if (!Array.isArray(data.leads) || !Array.isArray(data.followUps)) return null;
    // Data saved before the team and visits existed gets the sample values.
    const leads = data.leads.map((l) => ({ ...l, assignedTo: l.assignedTo ?? agentFor(l.id) }));
    const visits = Array.isArray(data.visits)
      ? data.visits
      : createVisits(Number(read(SEEN_KEY) ?? Date.now())).filter((v) =>
          leads.some((l) => l.id === v.leadId && (l.status === "Visit booked" || l.status === "Deal closed")),
        );
    return { leads, followUps: data.followUps, visits };
  } catch {
    return null;
  }
}

/**
 * Moves saved times forward by however long the demo was closed, so a lead that
 * was "8 min ago" yesterday is still "8 min ago" at today's client meeting.
 */
function freshen(data: DemoData, lastSeen: number, now: number): DemoData {
  const gap = now - lastSeen;
  if (!Number.isFinite(gap) || gap < STALE_AFTER) return data;
  const days = daysBetween(lastSeen, now);
  return {
    leads: data.leads.map((l) => ({
      ...l,
      receivedAt: l.receivedAt + gap,
      statusChangedAt: l.statusChangedAt + gap,
      messages: l.messages.map((m) => ({ ...m, at: m.at + gap })),
    })),
    followUps: data.followUps.map((f) => ({
      ...f,
      dueAt: noonInDays(f.dueAt, days),
      doneAt: f.doneAt === null ? null : f.doneAt + gap,
    })),
    visits: data.visits.map((v) => ({ ...v, at: addDays(v.at, days) })),
  };
}

const dataOf = ({ leads, followUps, visits }: DemoData): DemoData => ({ leads, followUps, visits });

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: Partial<Snapshot>) {
  if (!snapshot) return;
  snapshot = { ...snapshot, now: Date.now(), ...next };
  write(DATA_KEY, JSON.stringify(dataOf(snapshot)));
  write(SEEN_KEY, String(snapshot.now));
  emit();
}

function withAutoReply(lead: Lead): Lead {
  if (lead.messages.some((m) => m.from === "auto")) return lead;
  const reply: Message = { id: `${lead.id}-auto`, from: "auto", text: autoReplyText(lead.name), at: lead.receivedAt + 2000 };
  return { ...lead, messages: [lead.messages[0], reply, ...lead.messages.slice(1)] };
}

function load() {
  const now = Date.now();
  const saved = parse(read(DATA_KEY));
  const data = saved ? freshen(saved, Number(read(SEEN_KEY) ?? now), now) : createDemoData(now);
  snapshot = { leads: data.leads.map(withAutoReply), followUps: data.followUps, visits: data.visits, now, lastAddedId: null };
  commit({});
}

function tick() {
  if (!snapshot) return;
  const now = Date.now();
  if (now - snapshot.now >= STALE_AFTER) {
    // The computer slept with the demo open.
    commit(freshen(snapshot, snapshot.now, now));
    return;
  }
  snapshot = { ...snapshot, now };
  write(SEEN_KEY, String(now));
  emit();
}

function start() {
  if (started) return;
  started = true;
  window.setTimeout(load, SKELETON_MS);
  window.setInterval(tick, TICK_MS);
  window.addEventListener("storage", (e) => {
    // Keep two open tabs in step.
    if (e.key !== DATA_KEY || !snapshot) return;
    const data = parse(e.newValue);
    if (!data) return;
    snapshot = { ...snapshot, ...data, now: Date.now() };
    emit();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

function updateLead(id: string, change: (lead: Lead) => Lead) {
  if (!snapshot) return;
  commit({ leads: snapshot.leads.map((l) => (l.id === id ? change(l) : l)) });
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const actions = {
  addRandomLead(): Lead | null {
    if (!snapshot) return null;
    const { leads } = snapshot;
    // New leads go to whoever has the fewest open ones.
    const open = (agent: Agent) =>
      leads.filter((l) => l.assignedTo === agent && l.status !== "Deal closed" && l.status !== "Lost").length;
    const agent = [...AGENTS].sort((a, b) => open(a) - open(b))[0];
    const lead = createRandomLead(
      Date.now(),
      leads.map((l) => l.name),
      agent,
    );
    commit({ leads: [lead, ...snapshot.leads], lastAddedId: lead.id });
    return lead;
  },

  /** Returns false when the lead is gone, e.g. after a reset. */
  sendAutoReply(id: string): boolean {
    if (!snapshot?.leads.some((l) => l.id === id)) return false;
    updateLead(id, withAutoReply);
    return true;
  },

  setStatus(id: string, status: Status) {
    updateLead(id, (l) => (l.status === status ? l : { ...l, status, statusChangedAt: Date.now() }));
  },

  /** A first reply also moves a new lead to Contacted. */
  sendReply(id: string, text: string) {
    updateLead(id, (l) => {
      const at = Date.now();
      const first = l.status === "New";
      return {
        ...l,
        status: first ? "Contacted" : l.status,
        statusChangedAt: first ? at : l.statusChangedAt,
        messages: [...l.messages, { id: newId(), from: "agent", text, at }],
      };
    });
  },

  assign(id: string, assignedTo: Agent) {
    updateLead(id, (l) => ({ ...l, assignedTo }));
  },

  setNotes(id: string, notes: string) {
    updateLead(id, (l) => ({ ...l, notes }));
  },

  /** One open follow-up per lead: setting another date moves the existing one. */
  setFollowUp(lead: Lead, days: number): { dueAt: number; moved: boolean } {
    const dueAt = noonInDays(Date.now(), days);
    const open = snapshot?.followUps.find((f) => f.leadId === lead.id && f.doneAt === null);
    const followUps = snapshot?.followUps ?? [];
    if (open) {
      commit({ followUps: followUps.map((f) => (f.id === open.id ? { ...f, dueAt } : f)) });
    } else {
      const item: FollowUp = {
        id: newId(),
        leadId: lead.id,
        dueAt,
        note: `Follow up about the ${lead.property} in ${lead.area}`,
        doneAt: null,
      };
      commit({ followUps: [...followUps, item] });
    }
    return { dueAt, moved: Boolean(open) };
  },

  setFollowUpDone(id: string, done: boolean) {
    if (!snapshot) return;
    commit({
      followUps: snapshot.followUps.map((f) => (f.id === id ? { ...f, doneAt: done ? Date.now() : null } : f)),
    });
  },

  /** One coming visit per lead: booking again moves it. Also moves the lead to Visit booked. */
  bookVisit(lead: Lead, details: { at: number; address: string; remind: boolean }, visitId?: string) {
    if (!snapshot) return;
    const visits = visitId
      ? snapshot.visits.map((v) => (v.id === visitId ? { ...v, ...details } : v))
      : [...snapshot.visits, { id: newId(), leadId: lead.id, ...details }];
    const moves = lead.status !== "Visit booked" && lead.status !== "Deal closed";
    commit({
      visits,
      leads: moves
        ? snapshot.leads.map((l) => (l.id === lead.id ? { ...l, status: "Visit booked", statusChangedAt: Date.now() } : l))
        : snapshot.leads,
    });
  },

  setReminder(id: string, remind: boolean) {
    if (!snapshot) return;
    commit({ visits: snapshot.visits.map((v) => (v.id === id ? { ...v, remind } : v)) });
  },

  cancelVisit(id: string) {
    if (!snapshot) return;
    commit({ visits: snapshot.visits.filter((v) => v.id !== id) });
  },

  addVisit(visit: Visit) {
    if (!snapshot) return;
    commit({ visits: [...snapshot.visits, visit] });
  },

  /** Adds the listing to each chat. Returns how to undo it. */
  sendListing(listing: Listing, leadIds: string[]): () => void {
    if (!snapshot) return () => {};
    const at = Date.now();
    const before = new Map(snapshot.leads.filter((l) => leadIds.includes(l.id) && !hasListing(listing, l)).map((l) => [l.id, l]));
    commit({
      leads: snapshot.leads.map((l) =>
        before.has(l.id)
          ? {
              ...l,
              status: l.status === "New" ? "Contacted" : l.status,
              statusChangedAt: l.status === "New" ? at : l.statusChangedAt,
              messages: [...l.messages, { id: listingMessageId(listing, l), from: "agent", text: listingText(listing, l), at }],
            }
          : l,
      ),
    });
    return () => {
      if (snapshot) commit({ leads: snapshot.leads.map((l) => before.get(l.id) ?? l) });
    };
  },

  /** Restores the original leads and returns what was there, for Undo. */
  reset(): DemoData | null {
    if (!snapshot) return null;
    const before = dataOf(snapshot);
    commit({ ...createDemoData(Date.now()), lastAddedId: null });
    return before;
  },

  restore(data: DemoData) {
    commit(data);
  },
};

type Store = { state: Snapshot | null; actions: typeof actions };

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => null,
  );
  return <StoreContext value={{ state, actions }}>{children}</StoreContext>;
}

/** `state` is null until the first load finishes: show a skeleton. */
export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
