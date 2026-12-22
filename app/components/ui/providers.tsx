"use client";

import { MotionConfig } from "motion/react";
import { ToastProvider } from "./toast";
import { SproutLoader } from "./sprout";

/** Provider global: hormati prefers-reduced-motion, toast, dan loader kunjungan pertama. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <SproutLoader />
        {children}
      </ToastProvider>
    </MotionConfig>
  );
}
