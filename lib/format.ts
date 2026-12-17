import type { FollowUp, Lead, Visit } from "./types";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** 85 -> "85 Lakh", 250 -> "2.5 Crore" */
export function formatBudget(lakh: number): string {
  if (lakh < 100) return `${lakh} Lakh`;
  return `${Number((lakh / 100).toFixed(2))} Crore`;
}

export function relativeTime(at: number, now: number): string {
  const diff = Math.max(0, now - at);
  if (diff < MINUTE) return "Just now";
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)} hr ago`;
  const days = Math.floor(diff / DAY);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

/** "3 hr 10 min" */
export function waitingFor(at: number, now: number): string {
  const mins = Math.max(0, Math.floor((now - at) / MINUTE));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (h >= 24) return `${Math.floor(h / 24)} days`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function startOfDay(at: number): number {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Whole calendar days from a to b, positive when b is later. */
export function daysBetween(a: number, b: number): number {
  return Math.round((startOfDay(b) - startOfDay(a)) / DAY);
}

/** Noon on the calendar day `days` away from `from`. */
export function noonInDays(from: number, days: number): number {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  d.setHours(12, 0, 0, 0);
  return d.getTime();
}

export function formatDate(at: number): string {
  return new Date(at).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatDayTime(at: number, now: number): string {
  const time = new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const days = daysBetween(at, now);
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return `${formatDate(at)}, ${time}`;
}

export function greeting(now: number): string {
  const h = new Date(now).getHours();
  if (h >= 4 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  return "Good evening";
}

export function isLate(lead: Lead, now: number): boolean {
  return lead.status === "New" && now - lead.receivedAt > HOUR;
}

export function isSameMonth(a: number, b: number): boolean {
  const x = new Date(a);
  const y = new Date(b);
  return x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear();
}

export type DueGroup = "overdue" | "today" | "upcoming";

export function dueGroup(item: FollowUp, now: number): DueGroup {
  const days = daysBetween(now, item.dueAt);
  return days < 0 ? "overdue" : days === 0 ? "today" : "upcoming";
}

export function dueLabel(dueAt: number, now: number): string {
  const days = daysBetween(now, dueAt);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days === -1) return "1 day overdue";
  if (days < 0) return `${-days} days overdue`;
  return `Due in ${days} days`;
}

/** Plot footprint in 5 Marla units: 5 Marla 1, 10 Marla 2, 1 Kanal 4. */
export function plotUnits(property: string): 1 | 2 | 4 {
  if (property.includes("Kanal")) return 4;
  return property.startsWith("10 Marla") ? 2 : 1;
}

export function formatToday(now: number): string {
  return new Date(now).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

export const plural = (count: number, one: string, many = `${one}s`): string => `${count} ${count === 1 ? one : many}`;

/** The same time of day, `days` later. */
export function addDays(at: number, days: number): number {
  const d = new Date(at);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

export function atTime(day: number, hours: number, minutes = 0): number {
  const d = new Date(day);
  d.setHours(hours, minutes, 0, 0);
  return d.getTime();
}

/** The next given weekday after today (0 is Sunday). */
export function nextWeekday(now: number, weekday: number): number {
  const ahead = (weekday - new Date(now).getDay() + 7) % 7 || 7;
  return addDays(now, ahead);
}

export function formatTime(at: number): string {
  return new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Local date as a date input wants it: 2026-12-20 */
export function toDateInput(at: number): string {
  const d = new Date(at);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

/** Local time as a time input wants it: 16:00 */
export function toTimeInput(at: number): string {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export type VisitGroup = "today" | "upcoming" | "past";

export function visitGroup(visit: Visit, now: number): VisitGroup {
  const days = daysBetween(now, visit.at);
  return days === 0 ? "today" : days > 0 ? "upcoming" : "past";
}

/** A reminder only makes sense while "1 day before" is still ahead. */
export function canRemind(at: number, now: number): boolean {
  return at - DAY > now;
}
