"use client";

import { useEffect, useRef, useState } from "react";
import type { MotionValue } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createPainter } from "@/lib/webgl";
import { blackHoleFragment } from "@/shaders/blackHole";

type Rgb = readonly [number, number, number];

const EMBER: Rgb = [216, 247, 154]; // body of the disk
const HOT: Rgb = [255, 229, 158]; // inner edge
const ICE: Rgb = [54, 209, 155]; // side spinning towards the viewer
const VOID: Rgb = [13, 33, 40]; // background

const INTRO_SECONDS = 2.4;
const STAR_MAP = `${process.env.NEXT_PUBLIC_BASE_PATH}/images/star-map.webp`;

/** Render resolution and ray steps. Phones get less of both. */
const QUALITY = {
  desktop: { scale: 0.65, steps: 130 },
  phone: { scale: 0.5, steps: 90 },
};

type BlackHoleProps = {
  /** Camera position: 0 is a far orbit, 1 is past the horizon. */
  progress: MotionValue<number>;
  /**
   * For use as part of another scene: starts in place, turns slower, and has a black
   * background so that `mix-blend-screen` leaves only the light.
   */
  embedded?: boolean;
};

/** The ray-traced black hole. Falls back to a CSS glow when WebGL is unavailable. */
export function BlackHole({ progress, embedded = false }: BlackHoleProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const abort = new AbortController();
    const { signal } = abort;
    let stop: (() => void) | undefined;

    const start = async () => {
      const scene = await createScene(canvas, signal);
      if (signal.aborted) return;
      if (scene) stop = fly(root, canvas, scene, { progress, embedded, still });
      else setFailed(true);
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost, { signal });
    start();

    return () => {
      abort.abort();
      stop?.();
    };
  }, [progress, embedded, still]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-pauses-edge-blur
      className={`pointer-events-none absolute inset-0 isolate overflow-hidden select-none ${embedded ? "" : "bg-midnight"}`}
    >
      {failed ? (
        <StaticHole />
      ) : (
        <canvas ref={canvasRef} className="absolute inset-0 block size-full" />
      )}
    </div>
  );
}

type Scene = NonNullable<Awaited<ReturnType<typeof createScene>>>;

/** Runs the camera and draws while the scene can be seen. Returns a function that stops it. */
function fly(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  scene: Scene,
  { progress, embedded, still }: Required<BlackHoleProps> & { still: boolean },
) {
  const { gl, uniforms } = scene;
  if (embedded) gl.uniform3f(uniforms.uVoid, 0, 0, 0);
  const speed = embedded ? 0.8 : 1;

  let disposed = false;
  let visible = true;
  let frame = 0;
  let previous = 0;
  let started = 0;
  let time = 3;
  let camera = progress.get();
  let drawn = -1;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

  const { scale, steps } = window.innerWidth < 810 ? QUALITY.phone : QUALITY.desktop;
  gl.uniform1f(uniforms.uSteps, steps);

  const readLift = () => parseFloat(getComputedStyle(root).getPropertyValue("--hole-lift")) || 0;
  let lift = readLift();

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * scale;
    const width = Math.max(2, Math.round(root.clientWidth * ratio));
    const height = Math.max(2, Math.round(root.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    // Always set these: after a restart the canvas keeps its size but the shader is new.
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uniforms.uRes, width, height);
    gl.uniform1f(uniforms.uLift, lift * ratio);
  };

  const draw = (position: number, intro: number) => {
    resize();
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uProgress, position);
    gl.uniform1f(uniforms.uIntro, intro);
    gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawn = position;
  };

  // Reduced motion: one still frame that fades out as the page scrolls.
  const drawStill = () => {
    draw(0, 1);
    const fade = Math.min(1, Math.max(0, (progress.get() - 0.55) / 0.4));
    canvas.style.opacity = String(1 - fade);
  };

  const tick = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 0.016;
    previous = now;
    started ||= now;
    time += delta * speed;
    camera += (progress.get() - camera) * 0.2;
    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;

    // Past the horizon the picture is a flat colour, so skip the work.
    const settledInTheDark = camera > 0.985 && drawn > 0.985;
    if (!settledInTheDark) {
      const intro = embedded ? 1 : Math.min(1, (now - started) / 1000 / INTRO_SECONDS);
      draw(camera, intro);
    }
    frame = requestAnimationFrame(tick);
  };

  const play = () => {
    if (disposed) return;
    if (still) {
      drawStill();
    } else if (!frame) {
      previous = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = 1 - (event.clientY / window.innerHeight) * 2;
  };

  const resizeObserver = new ResizeObserver(() => {
    lift = readLift();
    if (still) drawStill();
    else resize();
  });
  resizeObserver.observe(root);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play();
  });
  visibilityObserver.observe(root);

  if (!still) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }
  document.addEventListener("visibilitychange", play);
  const stopListening = progress.on("change", () => {
    if (visible) play();
  });

  const sky = loadSky(gl, () => {
    if (disposed) return;
    gl.uniform1f(uniforms.uHasSky, 1);
    if (still) drawStill();
  });

  canvas.style.opacity = "1";
  play();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    stopListening();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("visibilitychange", play);
    gl.deleteTexture(sky);
    scene.dispose();
  };
}

function StaticHole() {
  return (
    <>
      <div className="absolute top-1/2 left-1/2 h-[22vmin] w-[86vmin] -translate-1/2 -rotate-6 rounded-full bg-[radial-gradient(closest-side,transparent_38%,var(--color-lime-mist)_55%,rgb(255_240_224/0.9)_62%,var(--color-lime-mist)_70%,transparent)] opacity-90 blur-[6px]" />
      <div className="absolute top-1/2 left-1/2 size-[30vmin] -translate-1/2 rounded-full bg-midnight shadow-[0_0_0_1.5px_rgb(255_241_224/0.85),0_0_60px_10px_var(--color-lime-mist)]" />
    </>
  );
}

const UNIFORMS = [
  "uRes",
  "uTime",
  "uProgress",
  "uPointer",
  "uSteps",
  "uEmber",
  "uIce",
  "uHot",
  "uStars",
  "uVoid",
  "uSkyTex",
  "uHasSky",
  "uLift",
  "uIntro",
] as const;

async function createScene(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl || gl.isContextLost()) return null;

  const painter = await createPainter(gl, blackHoleFragment, signal);
  if (!painter) return null;

  const uniforms = painter.locate(UNIFORMS);

  const setColor = (location: WebGLUniformLocation | null, [r, g, b]: Rgb) =>
    gl.uniform3f(location, r / 255, g / 255, b / 255);
  setColor(uniforms.uEmber, EMBER);
  setColor(uniforms.uHot, HOT);
  setColor(uniforms.uIce, ICE);
  setColor(uniforms.uVoid, VOID);
  gl.uniform1f(uniforms.uStars, 1);
  gl.uniform1f(uniforms.uHasSky, 0);
  gl.uniform1i(uniforms.uSkyTex, 0);

  return { gl, uniforms, dispose: painter.dispose };
}

/** Starts as one black pixel, then swaps in the star map that the hole bends. */
function loadSky(gl: WebGLRenderingContext, onReady: () => void) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // Decoded in the background: decoding during the upload would freeze the page.
  fetch(STAR_MAP)
    .then((response) => response.blob())
    .then((file) => createImageBitmap(file))
    .then((image) => {
      if (!gl.isTexture(texture)) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      image.close();
      onReady();
    })
    .catch(() => console.warn("[black hole] The star map did not load. Drawing without it."));
  return texture;
}
