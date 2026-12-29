type PulseDotProps = {
  /** Background colour, and a soft ring if it has one. */
  className?: string;
};

/** Small green status dot that sends out a fading ring. */
export function PulseDot({ className = "bg-emerald ring-4 ring-emerald/20" }: PulseDotProps) {
  return (
    <span aria-hidden className={`relative size-2 shrink-0 rounded-full ${className}`}>
      <span className="absolute inset-0 animate-dot-pulse rounded-full bg-inherit motion-reduce:animate-none" />
    </span>
  );
}
