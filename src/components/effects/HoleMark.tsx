"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createPainter, type Painter } from "@/lib/webgl";
import { holeMarkFragment } from "@/shaders/holeMark";

const IDLE_SPEED = 0.7;
const BUSY_SPEED = 1.8;

type Shared = { busy: MotionValue<number>; still: boolean };

/** Small live black hole. Spins faster while `busy` is 1. */
export function HoleMark({ busy }: { busy: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const still = useReducedMotion();
  const near = useInView(canvasRef, { once: true, margin: "100% 0px" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas) return;
    const abort = new AbortController();
    const { signal } = abort;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false });
    let stop: (() => void) | undefined;

    const start = async () => {
      const painter =
        gl && !gl.isContextLost() ? await createPainter(gl, holeMarkFragment, signal) : null;
      if (signal.aborted) return;
      if (gl && painter) stop = spin(canvas, gl, painter, { busy, still });
      else setFailed(true);
    };
    const onContextLost = () => setFailed(true);
    canvas.addEventListener("webglcontextlost", onContextLost, { signal });
    start();

    return () => {
      abort.abort();
      stop?.();
    };
  }, [near, busy, still]);

  if (failed) {
    return (
      <div className="grid size-full place-items-center rounded-full bg-[radial-gradient(closest-side,var(--color-midnight)_22%,var(--color-warm-lime)_24%,var(--color-slate-teal)_30%,var(--color-slate-teal)_57%,var(--color-warm-lime)_60%,transparent_90%)]" />
    );
  }
  return <canvas ref={canvasRef} className="block size-full" />;
}

/** Draws the hole while it can be seen. Returns a function that stops it. */
function spin(
  canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext,
  painter: Painter,
  { busy, still }: Shared,
) {
  const uniforms = painter.locate(["uRes", "uTime"]);

  let frame = 0;
  let previous = 0;
  let time = 3;
  let speed = IDLE_SPEED;
  let visible = false;

  const draw = () => {
    gl.uniform1f(uniforms.uTime, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now: number) => {
    frame = 0;
    if (!visible) return;
    const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    speed += ((busy.get() ? BUSY_SPEED : IDLE_SPEED) - speed) * 0.06;
    time += delta * speed;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const resizeObserver = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
    draw();
  });
  resizeObserver.observe(canvas);

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !still && !frame) {
      previous = 0;
      frame = requestAnimationFrame(tick);
    }
  });
  visibilityObserver.observe(canvas);

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    painter.dispose();
  };
}
