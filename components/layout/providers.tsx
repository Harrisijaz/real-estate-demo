"use client";

import { MotionConfig, MotionGlobalConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { StoreProvider } from "@/lib/store";

// "Reduce motion" turns Framer animations off completely, fades included.
if (typeof window !== "undefined") {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  MotionGlobalConfig.skipAnimations = query.matches;
  query.addEventListener("change", (e) => {
    MotionGlobalConfig.skipAnimations = e.matches;
  });
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <MotionConfig reducedMotion="user">
        <StoreProvider>{children}</StoreProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
