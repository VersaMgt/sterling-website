"use client";

import { Fragment } from "react";
import { MotionConfig } from "motion/react";
import * as m from "motion/react-m";

/** Text that comes into focus one word at a time when it scrolls into view. */
export function WordReveal({ text }: { text: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <m.span
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.05 }}
      >
        {text.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <m.span
              variants={{
                hidden: { opacity: 0.001, y: 12, filter: "blur(8px)" },
                shown: { opacity: 1, y: 0, filter: "blur(0px)" },
              }}
              transition={{ type: "spring", bounce: 0, duration: 0.8 }}
              className="inline-block"
            >
              {word}
            </m.span>
          </Fragment>
        ))}
      </m.span>
    </MotionConfig>
  );
}
