"use client";

/**
 * Label with a light falling down a line. Clicking it scrolls a little over one screen.
 * `--cue-line` sets the length of the line.
 */
export function ScrollCue({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.scrollBy({ top: window.innerHeight * 1.1 })}
      className="inline-flex cursor-pointer flex-col items-center gap-2.5 rounded-sm px-2.5 py-1.5 transition-opacity duration-200 hover:opacity-80"
    >
      <span className="text-xs font-medium tracking-[0.08em] uppercase [text-shadow:0_1px_12px_rgb(0_0_0/0.8)]">
        {label}
      </span>
      <span aria-hidden className="relative h-(--cue-line) w-px overflow-hidden bg-snow/18">
        <span className="absolute -left-px h-3.5 w-[3px] animate-[scroll-cue-fall_1.8s_cubic-bezier(0.77,0,0.175,1)_infinite] rounded-xs bg-mint shadow-[0_0_12px_var(--color-mint)] motion-reduce:animate-none" />
      </span>
    </button>
  );
}
