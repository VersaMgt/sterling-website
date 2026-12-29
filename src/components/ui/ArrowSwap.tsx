const ARROW = "absolute inset-0 size-full transition-transform duration-250 ease-out-soft";

function Arrow({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`${ARROW} ${className}`}
    >
      <path d="M7 7h10v10M7 17 17 7" />
    </svg>
  );
}

/** Arrow that slides out while another slides in when the surrounding `group` is hovered. */
export function ArrowSwap() {
  return (
    <span className="relative size-3.5 overflow-hidden">
      <Arrow className="group-hover:translate-x-4" />
      <Arrow className="-translate-x-4 group-hover:translate-x-0" />
    </span>
  );
}
