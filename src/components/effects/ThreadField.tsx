"use client";

import { useEffect, useRef } from "react";
import { useInView } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { animateWhileVisible, createRandom, fitCanvas } from "@/lib/canvas";

const THREADS = 150;
const TWIST = 0.8;

const THREAD = "146,204,20";
const THREAD_TIP = "178,214,84";
const SPARK = "74,122,28";
const GLOW = "224,251,140";

/** Radius of the disc: Figma's 139 design pixels, or a third of the width on phones. */
const discRadius = (width: number) =>
  Math.min(139 * Math.min(1.27, Math.max(1, window.innerWidth / 1512)), width * 0.326);

/** Lime threads streaming out of a dark disc, with sparks falling in. Leans after the cursor. */
export function ThreadField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const near = useInView(canvasRef, { once: true, margin: "100% 0px" });

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!near || !canvas || !context) return;

    const random = createRandom();
    const threads = Array.from({ length: THREADS }, () => ({
      angle: random() * Math.PI * 2,
      length: 0.45 + random() * 0.75,
      twist: (random() - 0.5) * 0.6,
      alpha: 0.16 + random() * 0.42,
      spark: random(),
      speed: 0.25 + random() * 0.75,
    }));

    let size = fitCanvas(canvas, context);
    let time = 4;
    const lean = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const draw = (delta: number) => {
      const { width, height } = size;
      time += delta;
      lean.x += (lean.targetX - lean.x) * 0.04;
      lean.y += (lean.targetY - lean.y) * 0.04;

      const radius = discRadius(width);
      const reach = Math.hypot(width, height) * 0.55;
      const cx = width / 2 + lean.x * 18;
      const cy = height / 2 + lean.y * 12;

      context.clearRect(0, 0, width, height);

      const glow = context.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 2.5);
      glow.addColorStop(0, `rgba(${GLOW},0.95)`);
      glow.addColorStop(0.3, `rgba(${GLOW},0.62)`);
      glow.addColorStop(0.65, `rgba(${GLOW},0.2)`);
      glow.addColorStop(1, `rgba(${GLOW},0)`);
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      context.lineWidth = 1.2;
      for (const thread of threads) {
        const from = thread.angle + time * 0.02 * thread.speed;
        const to = from + TWIST * (0.6 + thread.twist);
        const bend = from + TWIST * 0.35;
        const end = radius + (reach - radius) * thread.length;

        const x0 = cx + Math.cos(from) * radius * 0.98;
        const y0 = cy + Math.sin(from) * radius * 0.98;
        const x1 = cx + Math.cos(bend) * end * 0.45;
        const y1 = cy + Math.sin(bend) * end * 0.45 * 0.85;
        const x2 = cx + Math.cos(to) * end;
        const y2 = cy + Math.sin(to) * end * 0.78;

        const stroke = context.createLinearGradient(x0, y0, x2, y2);
        stroke.addColorStop(0, `rgba(${THREAD},${Math.min(1, thread.alpha * 2)})`);
        stroke.addColorStop(0.35, `rgba(${THREAD},${thread.alpha})`);
        stroke.addColorStop(1, `rgba(${THREAD_TIP},0)`);
        context.strokeStyle = stroke;
        context.beginPath();
        context.moveTo(x0, y0);
        context.quadraticCurveTo(x1, y1, x2, y2);
        context.stroke();

        if (thread.spark > 0.55) {
          const t = 1 - ((time * 0.12 * thread.speed + thread.spark * 7) % 1);
          const s = 1 - t;
          const x = s * s * x0 + 2 * s * t * x1 + t * t * x2;
          const y = s * s * y0 + 2 * s * t * y1 + t * t * y2;
          context.fillStyle = `rgba(${SPARK},${0.25 + 0.65 * s})`;
          context.beginPath();
          context.arc(x, y, 1.3, 0, Math.PI * 2);
          context.fill();
        }
      }

      const rim = context.createRadialGradient(cx, cy, radius * 0.97, cx, cy, radius * 1.05);
      rim.addColorStop(0, "rgba(246,255,205,1)");
      rim.addColorStop(0.55, "rgba(236,255,170,0.9)");
      rim.addColorStop(1, "rgba(226,250,140,0)");
      context.fillStyle = rim;
      context.beginPath();
      context.arc(cx, cy, radius * 1.05, 0, Math.PI * 2);
      context.fill();

      const disc = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
      disc.addColorStop(0, "#3c5d61");
      disc.addColorStop(0.84, "#3c6060");
      disc.addColorStop(0.95, "#446e58");
      disc.addColorStop(1, "#5a8a50");
      context.fillStyle = disc;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();
    };

    const resizeObserver = new ResizeObserver(() => {
      size = fitCanvas(canvas, context);
      draw(0);
    });
    resizeObserver.observe(canvas);
    if (still) return () => resizeObserver.disconnect();

    const onPointerMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const within = (value: number) => Math.min(1, Math.max(-1, value));
      lean.targetX = within(((event.clientX - box.left) / box.width - 0.5) * 2);
      lean.targetY = within(((event.clientY - box.top) / box.height - 0.5) * 2);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    const stop = animateWhileVisible(canvas, draw);

    return () => {
      stop();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [near, still]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-pauses-edge-blur
      className={`pointer-events-none block w-full mask-[linear-gradient(transparent,#000_16%,#000_78%,transparent)] ${className}`}
    />
  );
}
