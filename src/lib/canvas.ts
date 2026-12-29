/** Matches a canvas's pixels to its size on screen, so drawing uses CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

/** Calls `draw` with the seconds since the last frame, only while the element can be seen. */
export function animateWhileVisible(element: Element, draw: (delta: number) => void) {
  let frame = 0;
  let previous = 0;
  let visible = false;

  const tick = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
    previous = now;
    draw(delta);
    frame = requestAnimationFrame(tick);
  };
  const play = () => {
    if (frame) return;
    previous = 0;
    frame = requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", play);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", play);
  };
}

/** Repeatable random numbers from 0 to 1, so a scene looks the same on every visit. */
export function createRandom(seed = 7) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}
