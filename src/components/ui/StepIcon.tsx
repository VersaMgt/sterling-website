/**
 * Temporary icons, redrawn from the Figma frame.
 * Replace them with the designer's files when the Drive folder is available.
 */
const PATHS = {
  document: (
    <path d="M46 5H20a8 8 0 0 0-8 8v50a8 8 0 0 0 8 8h36a8 8 0 0 0 8-8V23L46 5v10a8 8 0 0 0 8 8h10M24 41h21M24 52h31" />
  ),
  team: (
    <>
      <circle cx="38" cy="17" r="11.5" />
      <circle cx="13.5" cy="57" r="11.5" />
      <circle cx="62.5" cy="57" r="11.5" />
      <path d="M22 25.5a27 27 0 0 0-8.5 13M54 25.5a27 27 0 0 1 8.5 13M30 67a22 22 0 0 0 16 0" />
    </>
  ),
  merge: (
    <>
      <circle cx="10.5" cy="13" r="8" />
      <circle cx="10.5" cy="38" r="8" />
      <circle cx="10.5" cy="63" r="8" />
      <path d="M18.5 13H27c17 0 13 25 32 25M18.5 63H27c17 0 13-25 32-25M18.5 38H74M64 28.5l10 9.5-10 9.5" />
    </>
  ),
  complete: (
    <>
      <circle cx="38" cy="38" r="25" />
      <path d="m23 40 9.5 9L50 31M38 3a35 35 0 0 1 35 35M3 38a35 35 0 0 0 35 35" />
    </>
  ),
};

export type StepIconName = keyof typeof PATHS;

export function StepIcon({ name, className }: { name: StepIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 76 76"
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
