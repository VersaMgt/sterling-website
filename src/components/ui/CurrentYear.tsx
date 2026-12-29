"use client";

import { useSyncExternalStore } from "react";
import { currentYear } from "@/lib/year";

/** Checks every minute, so a page left open over New Year changes too. */
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

/** This year. `initial` is what the server sent; the browser corrects it if it is out of date. */
export function CurrentYear({ initial }: { initial: string }) {
  return useSyncExternalStore(subscribe, currentYear, () => initial);
}
