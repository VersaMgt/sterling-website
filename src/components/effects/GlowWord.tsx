"use client";

import type { PointerEvent } from "react";

/** Large decorative word that lights up around the cursor. */
export function GlowWord({ children, className = "" }: { children: string; className?: string }) {
  const follow = (event: PointerEvent<HTMLParagraphElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  };

  return (
    <p
      aria-hidden
      onPointerMove={follow}
      className={`group relative w-fit whitespace-nowrap select-none ${className}`}
    >
      {children}
      <span className="absolute inset-0 bg-[radial-gradient(circle_0.8em_at_var(--x,50%)_var(--y,50%),var(--color-warm-lime),transparent_70%)] bg-clip-text text-transparent opacity-0 transition-opacity duration-400 ease-out-soft group-hover:opacity-100">
        {children}
      </span>
    </p>
  );
}
