import { useEffect } from "react";
import { useMotionValue, useScroll, useTransform } from "motion/react";

/** Scroll distance of the dive, in viewport heights. The section is this plus one screen tall. */
export const DIVE_LENGTH = 2.2;

/** 0 at the top of the page, 1 once the camera has crossed the horizon. */
export function useDiveProgress() {
  const { scrollY } = useScroll();
  const viewportHeight = useMotionValue(900);

  useEffect(() => {
    let width = 0;
    const measure = () => {
      // Phone toolbars change the height while scrolling. Following that would make the dive jump.
      const toolbarOnly = window.innerWidth === width && matchMedia("(pointer: coarse)").matches;
      if (toolbarOnly) return;
      width = window.innerWidth;
      viewportHeight.set(window.innerHeight);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [viewportHeight]);

  return useTransform(() =>
    Math.min(1, Math.max(0, scrollY.get() / (DIVE_LENGTH * viewportHeight.get()))),
  );
}
