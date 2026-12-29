"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import * as m from "motion/react-m";

type RevealProps = { children: ReactNode; className?: string; delay?: number };

/** Rises and fades in the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <MotionConfig reducedMotion="user">
      <m.div
        initial={{ opacity: 0.001, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ type: "spring", bounce: 0, duration: 0.9, delay }}
        className={className}
      >
        {children}
      </m.div>
    </MotionConfig>
  );
}
