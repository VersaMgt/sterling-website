"use client";

import type { ReactNode } from "react";
import { LazyMotion, domAnimation } from "motion/react";

/**
 * Loads only the parts of Motion this site uses, which keeps the download small.
 * Animate with `m.div` from "motion/react-m". `motion.div` throws an error in here.
 */
export function MotionFeatures({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
