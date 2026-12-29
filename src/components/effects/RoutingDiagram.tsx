"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  animate,
  cubicBezier,
  motionValue,
  useInView,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";
import { HoleMark } from "@/components/effects/HoleMark";
import { site } from "@/content/site";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const { sources, outcomes } = site.diagram;

/** Seconds a pulse spends on its way in, inside the hole, and on its way out. */
const TRAVEL_IN = 1.1;
const INSIDE = 0.42;
const TRAVEL_OUT = 0.9;
const TRAIL_LENGTH = 0.28;
const MAX_PULSES = 12;

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const barEase = cubicBezier(0.23, 1, 0.32, 1);

/** Positions measured from the Figma frames, desktop and phone. */
const WIDE = {
  width: 745,
  height: 465,
  hole: { x: 348, y: 232.5, size: 220 },
  name: { y: 341, size: 20 },
  source: { width: 149, ys: [98, 232.5, 366], height: 39, line: 18, textX: 28, dotX: 17 },
  outcome: { x: 585, width: 159, height: 49, ys: [24.5, 128.5, 232.5, 336.5, 440.5] },
  bar: { x: 12, y: 32, width: 93, height: 4 },
  text: 15,
  textY: 22,
  radius: 8,
  curve: { in: [240, 202], out: [500, 440] },
  linesEnd: 575,
};
const NARROW: typeof WIDE = {
  width: 401,
  height: 258,
  hole: { x: 187, y: 129, size: 136 },
  name: { y: 197, size: 12 },
  source: { width: 80, ys: [56, 129, 202], height: 25, line: 12, textX: 40, dotX: 0 },
  outcome: { x: 316, width: 85, height: 31, ys: [15.5, 72.5, 129, 185.5, 242.5] },
  bar: { x: 8, y: 21, width: 69, height: 2.5 },
  text: 10.5,
  textY: 14.5,
  radius: 5,
  curve: { in: [132, 106], out: [264, 236] },
  linesEnd: 310,
};

type Pulse = { id: number; source: number; outcome: number };

/**
 * Work flowing through Sterling. Pulses leave a source, fall into the hole and come
 * out as an outcome, filling its bar. Clicking a source sends three at once.
 */
export function RoutingDiagram() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const still = useReducedMotion();
  const narrow = useMediaQuery("(max-width: 809px)");
  const layout = narrow ? NARROW : WIDE;

  const nextId = useRef(0);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const [leaving, setLeaving] = useState<number[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [levels] = useState(() => outcomes.map(({ level }) => motionValue<number>(level)));
  const inside = useRef(0);
  const busy = useMotionValue(0);

  const send = (source: number) => {
    // Prefer the outcome with the emptiest bar, with some chance mixed in.
    const scores = levels.map((level) => (1 - level.get()) * 0.8 + Math.random() * 0.35);
    const outcome = scores.indexOf(Math.max(...scores));
    const pulse = { id: nextId.current++, source, outcome };
    setPulses((current) => (current.length < MAX_PULSES ? [...current, pulse] : current));
  };
  const sendRandom = useEffectEvent(() => {
    if (!document.hidden) send(Math.floor(Math.random() * sources.length));
  });

  useEffect(() => {
    if (!inView || still) return;
    let timer = 0;
    const next = (delay: number) => {
      timer = window.setTimeout(() => {
        sendRandom();
        next(1400 + Math.random() * 900);
      }, delay);
    };
    next(300);
    return () => window.clearTimeout(timer);
  }, [inView, still]);

  const burst = (source: number) => {
    if (still) return;
    for (let i = 0; i < 3; i++) window.setTimeout(() => send(source), i * 160);
  };

  const enterHole = () => {
    inside.current += 1;
    busy.set(1);
  };
  const leaveHole = (outcome: number) => {
    inside.current -= 1;
    if (inside.current === 0) busy.set(0);
    setLeaving((current) => [...current, outcome]);
  };
  const arrive = (pulse: Pulse) => {
    setPulses((current) => current.filter(({ id }) => id !== pulse.id));
    setLeaving((current) => current.toSpliced(current.indexOf(pulse.outcome), 1));
    const level = levels[pulse.outcome];
    animate(level, Math.min(0.97, level.get() + 0.18), { duration: 0.4, ease: barEase }).then(() =>
      animate(level, outcomes[pulse.outcome].level, { duration: 6, ease: "linear" }),
    );
  };

  const { width, height, hole, source, outcome, curve } = layout;
  const inPath = (index: number) => {
    const y = source.ys[index];
    return `M${source.width},${y} C${curve.in[0]},${y} ${curve.in[1]},${hole.y} ${hole.x - hole.size * 0.2},${hole.y}`;
  };
  const outPath = (index: number) => {
    const y = outcome.ys[index];
    return `M${hole.x + hole.size * 0.2},${hole.y} C${curve.out[0]},${hole.y} ${curve.out[1]},${y} ${layout.linesEnd},${y}`;
  };
  const viewBox = `0 0 ${width} ${height}`;

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={`${sources.map((lines) => lines.join(" ")).join(", ")} flow through ${site.name} and become ${outcomes.map(({ label }) => label).join(", ")}.`}
      className="relative aspect-[401/258] w-full select-none tablet:aspect-[745/465]"
    >
      <svg viewBox={viewBox} fill="none" className="absolute inset-0 size-full overflow-visible">
        <g className="stroke-warm-lime" strokeWidth={narrow ? 0.9 : 1.3}>
          {sources.map((_, index) => (
            <path key={index} d={inPath(index)} />
          ))}
          {outcomes.map((_, index) => {
            const lit = leaving.includes(index) || hovered === index;
            return (
              <path
                key={index}
                d={outPath(index)}
                className={`transition-[stroke] duration-250 ${lit ? "stroke-emerald/60" : ""}`}
              />
            );
          })}
        </g>
        {pulses.map((pulse) => (
          <PulseMark
            key={pulse.id}
            inPath={inPath(pulse.source)}
            outPath={outPath(pulse.outcome)}
            size={narrow ? 0.7 : 1}
            onEnter={enterHole}
            onLeave={() => leaveHole(pulse.outcome)}
            onArrive={() => arrive(pulse)}
          />
        ))}
      </svg>

      <div
        className="pointer-events-none absolute aspect-square -translate-1/2"
        style={{
          left: `${(hole.x / width) * 100}%`,
          top: `${(hole.y / height) * 100}%`,
          width: `${(hole.size / width) * 100}%`,
        }}
      >
        <HoleMark busy={busy} />
      </div>

      <svg viewBox={viewBox} className="absolute inset-0 size-full overflow-visible">
        <text
          x={hole.x}
          y={layout.name.y}
          textAnchor="middle"
          fontSize={layout.name.size}
          className="fill-midnight font-semibold uppercase"
        >
          {site.name}
        </text>

        {sources.map((lines, index) => {
          const boxHeight = source.height + (lines.length - 1) * source.line * 0.8;
          const firstLine =
            source.ys[index] + layout.text * 0.35 - ((lines.length - 1) * source.line) / 2;
          return (
            <g key={index} onClick={() => burst(index)} className="group cursor-pointer">
              <rect
                y={source.ys[index] - boxHeight / 2}
                width={source.width}
                height={boxHeight}
                rx={layout.radius}
                className="fill-slate-teal transition-colors duration-200 group-hover:fill-midnight"
              />
              {source.dotX > 0 && (
                <g className="fill-[#9cc653]">
                  <circle cx={source.dotX} cy={firstLine - 5} r={4} />
                  <circle
                    cx={source.dotX}
                    cy={firstLine - 5}
                    r={4}
                    className="origin-center animate-dot-pulse [--pulse-size:2.5] [transform-box:fill-box] motion-reduce:animate-none"
                  />
                </g>
              )}
              <text
                fontSize={layout.text}
                textAnchor={narrow ? "middle" : "start"}
                className="fill-cloud"
              >
                {lines.map((line, row) => (
                  <tspan key={line} x={source.textX} y={firstLine + row * source.line}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}

        {outcomes.map(({ label, short }, index) => (
          <g
            key={label}
            transform={`translate(${outcome.x} ${outcome.ys[index] - outcome.height / 2})`}
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered(null)}
          >
            <rect
              width={outcome.width}
              height={outcome.height}
              rx={layout.radius}
              className={`transition-colors duration-200 ${hovered === index ? "fill-midnight" : "fill-slate-teal"}`}
            />
            <text x={layout.bar.x} y={layout.textY} fontSize={layout.text} className="fill-cloud">
              {narrow ? short : label}
            </text>
            <Bar level={levels[index]} {...layout.bar} />
          </g>
        ))}
      </svg>
    </div>
  );
}

type BarProps = {
  level: MotionValue<number>;
  x: number;
  y: number;
  width: number;
  height: number;
};

function Bar({ level, x, y, width, height }: BarProps) {
  const filled = useTransform(level, (value) => value * width);
  return (
    <>
      <rect x={x} y={y} width={width} height={height} rx={height / 2} className="fill-white/8" />
      <m.rect
        x={x}
        y={y}
        width={filled}
        height={height}
        rx={height / 2}
        className="fill-[#9cc653]"
      />
    </>
  );
}

type PulseMarkProps = {
  inPath: string;
  outPath: string;
  size: number;
  onEnter: () => void;
  onLeave: () => void;
  onArrive: () => void;
};

/** A glowing dot with a tail that runs the first path, vanishes for a moment, then runs the second. */
function PulseMark({ inPath, outPath, size, onEnter, onLeave, onArrive }: PulseMarkProps) {
  const inRef = useRef<SVGPathElement>(null);
  const outRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const enter = useEffectEvent(onEnter);
  const leave = useEffectEvent(onLeave);
  const arrive = useEffectEvent(onArrive);

  useEffect(() => {
    let cancelled = false;
    let playing: { stop: () => void } | undefined;

    const run = (path: SVGPathElement, duration: number, fadeAtEnd: boolean) => {
      const length = path.getTotalLength();
      const controls = animate(0, 1, {
        duration,
        ease: "linear",
        onUpdate: (time) => {
          const head = easeOutCubic(time);
          const tail = Math.min(head, TRAIL_LENGTH);
          const point = path.getPointAtLength(head * length);
          path.style.visibility = "visible";
          path.setAttribute("stroke-dasharray", `${tail} 2`);
          path.setAttribute("stroke-dashoffset", String(tail - head));
          dotRef.current?.setAttribute("transform", `translate(${point.x} ${point.y})`);
          dotRef.current?.setAttribute(
            "opacity",
            String(fadeAtEnd ? Math.min(1, (1 - time) / 0.18) : 1),
          );
        },
      });
      playing = controls;
      return controls;
    };

    const play = async () => {
      if (!inRef.current || !outRef.current) return;
      await run(inRef.current, TRAVEL_IN, true);
      if (cancelled) return;
      inRef.current.style.visibility = "hidden";
      enter();
      const pause = animate(0, 1, { duration: INSIDE });
      playing = pause;
      await pause;
      if (cancelled) return;
      leave();
      await run(outRef.current, TRAVEL_OUT, false);
      if (!cancelled) arrive();
    };
    play();

    return () => {
      cancelled = true;
      playing?.stop();
    };
  }, []);

  return (
    <g strokeLinecap="round" strokeWidth={1.8 * size}>
      <path ref={inRef} d={inPath} pathLength={1} visibility="hidden" className="stroke-emerald" />
      <path ref={outRef} d={outPath} pathLength={1} visibility="hidden" className="stroke-mint" />
      <g ref={dotRef} opacity={0} className="fill-emerald">
        <circle r={8 * size} opacity={0.18} />
        <circle r={3.2 * size} />
      </g>
    </g>
  );
}
