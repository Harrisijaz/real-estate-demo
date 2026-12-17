"use client";

import { useSyncExternalStore } from "react";

const KEY = "digital-era:sidebar-collapsed";
const listeners = new Set<() => void>();
let collapsed: boolean | null = null;

function get(): boolean {
  if (collapsed === null) {
    try {
      collapsed = window.localStorage.getItem(KEY) === "1";
    } catch {
      collapsed = false;
    }
  }
  return collapsed;
}

function toggle() {
  collapsed = !get();
  try {
    window.localStorage.setItem(KEY, collapsed ? "1" : "0");
  } catch {
    // Not saved, but the sidebar still moves.
  }
  listeners.forEach((l) => l());
}

export function useSidebar() {
  const value = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    get,
    () => false,
  );
  return { collapsed: value, toggle };
}
