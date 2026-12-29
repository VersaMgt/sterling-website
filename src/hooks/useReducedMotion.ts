import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Whether the visitor asked for less motion. */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
