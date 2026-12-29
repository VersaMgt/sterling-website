"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue } from "motion/react";
import { BlackHole } from "@/components/effects/BlackHole";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createNightSky } from "@/lib/nightSky";
import { animateWhileVisible, fitCanvas } from "@/lib/canvas";

/**
 * Night sky behind the end of the page: a black hole, stars, and comets that fall into it.
 * Keep it out of a stacking context of its own (no z-index), or the hole cannot blend
 * with the background behind it.
 */
export function FooterSky({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const farOrbit = useMotionValue(0);
  // All of this is heavy to set up, so wait until the visitor is a screen away.
  const near = useInView(rootRef, { once: true, margin: "100% 0px" });

  useEffect(() => {
    const canvas = canvasRef.current;
    const hole = holeRef.current;
    const context = canvas?.getContext("2d");
    if (!near || !canvas || !hole || !context) return;

    const pointer = { x: 0, y: 0 };
    let sky: ReturnType<typeof createNightSky>;

    const build = () => {
      const { width, height } = fitCanvas(canvas, context);
      const span = Math.min(hole.offsetHeight, hole.offsetWidth * 0.62);
      sky = createNightSky(context, {
        width,
        height,
        hole: {
          x: width / 2,
          y: hole.offsetTop + hole.offsetHeight / 2,
          radius: span * 0.1625,
        },
      });
      if (still) sky.drawStill();
      else sky.draw(0, pointer);
    };
    const resizeObserver = new ResizeObserver(build);
    resizeObserver.observe(canvas);
    if (still) return () => resizeObserver.disconnect();

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX / window.innerWidth - 0.5;
      pointer.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    const stop = animateWhileVisible(canvas, (delta) => sky?.draw(delta, pointer));

    return () => {
      stop();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [near, still]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-pauses-edge-blur
      className={`pointer-events-none overflow-hidden ${className}`}
    >
      <div
        ref={holeRef}
        className="absolute bottom-11 left-1/2 h-[min(400px,93vw)] w-[150%] -translate-x-1/2 mask-[linear-gradient(transparent,#000_16%,#000_74%,transparent)] mix-blend-screen tablet:bottom-0 tablet:h-125 tablet:w-full desktop:h-[calc(517*var(--u))]"
      >
        {near && <BlackHole progress={farOrbit} embedded />}
      </div>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full mask-[linear-gradient(transparent,#000_22%)]"
      />
    </div>
  );
}
