"use client";

import { useEffect, useState, type CSSProperties } from "react";

/** Four stacked blurs, each stronger and closer to the edge than the last. */
const LAYERS = [0, 1, 2, 3];

const mask = (edge: "top" | "bottom", layer: number) => {
  const start = layer * 20;
  return `linear-gradient(to ${edge}, transparent ${start}%, #000 ${start + 20}%, #000 ${start + 40}%, transparent ${start + 60}%)`;
};

const layerStyle = (edge: "top" | "bottom", layer: number, filter: string): CSSProperties => ({
  backdropFilter: filter,
  WebkitBackdropFilter: filter,
  maskImage: mask(edge, layer),
  WebkitMaskImage: mask(edge, layer),
});

/**
 * Soft blurred bands along the top and bottom of the screen. They switch off while an
 * element marked `data-pauses-edge-blur` is on screen, so the large effects stay smooth.
 */
export function EdgeBlur() {
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
      setPaused(visible.size > 0);
    });
    document
      .querySelectorAll("[data-pauses-edge-blur]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const band = `pointer-events-none fixed inset-x-0 z-30 transition-opacity duration-240 motion-reduce:transition-none [@media(prefers-reduced-transparency:reduce)]:hidden ${paused ? "opacity-0" : ""}`;

  return (
    <div aria-hidden>
      <div className={`${band} top-0 h-25 short:h-12`}>
        {!paused &&
          LAYERS.map((layer) => (
            <div
              key={layer}
              className="absolute inset-0"
              style={layerStyle("top", layer, `blur(${0.6 * 2 ** layer}px)`)}
            />
          ))}
      </div>
      <div className={`${band} bottom-0 h-18 short:h-9`}>
        {!paused &&
          LAYERS.map((layer) => (
            <div
              key={layer}
              className="absolute inset-0"
              style={layerStyle("bottom", layer, `blur(${0.75 * 2 ** layer}px)`)}
            />
          ))}
      </div>
    </div>
  );
}
