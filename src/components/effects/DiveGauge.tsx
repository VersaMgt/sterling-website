"use client";

import { useMotionTemplate, useTransform, type MotionValue } from "motion/react";
import * as m from "motion/react-m";

const TICKS = Array.from({ length: 61 }, (_, index) =>
  index % 10 === 0 ? 14 : index % 5 === 0 ? 9 : 5,
);

/** Ruler on the right edge, counting the distance down from 20 to 1 as the camera falls in. */
export function DiveGauge({ progress, label }: { progress: MotionValue<number>; label: string }) {
  const opacity = useTransform(progress, [0, 0.9, 0.99], [1, 1, 0]);
  const distance = useTransform(progress, (p) => Math.pow(20, 1 - p).toFixed(2));
  const top = useMotionTemplate`calc(var(--start) + (92% - var(--start)) * ${progress})`;

  return (
    <m.div
      aria-hidden
      initial={{ opacity: 0.001, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", bounce: 0, duration: 1, delay: 0.9 }}
      className="pointer-events-none absolute inset-y-0 right-0 w-45 font-mono text-[10px] [--start:24%] select-none tablet:text-xs tablet:[--start:20%] desktop:[--start:8%] short:[--start:34%]"
    >
      <m.div style={{ opacity }} className="absolute inset-0">
        <div className="absolute top-(--start) right-0 bottom-[8%] flex flex-col items-end justify-between">
          {TICKS.map((width, index) => (
            <div key={index} style={{ width }} className="h-px bg-[rgb(201_197_187/0.28)]" />
          ))}
        </div>
        <m.div
          style={{ top, y: "-50%" }}
          className="absolute right-0 flex items-center gap-2 text-right whitespace-nowrap text-[#efe2d3]"
        >
          <div className="flex flex-col gap-0.5">
            <span className="tracking-[0.04em] text-[rgb(201_197_187/0.62)]">{label}</span>
            <span className="tabular-nums">
              r = <m.span>{distance}</m.span> r<sub className="text-[0.7em]">s</sub>
            </span>
          </div>
          <div className="h-[1.5px] w-5.5 bg-current" />
        </m.div>
      </m.div>
    </m.div>
  );
}
