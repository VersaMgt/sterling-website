"use client";

import { useEffect } from "react";
import { AnimatePresence, MotionConfig, type Variants } from "motion/react";
import * as m from "motion/react-m";
import { site } from "@/content/site";

const EASE = [0.23, 1, 0.32, 1] as const;

const panel: Variants = {
  closed: { opacity: 0, transition: { duration: 0.22, ease: EASE } },
  open: {
    opacity: 1,
    transition: { duration: 0.42, ease: EASE, delayChildren: 0.08, staggerChildren: 0.06 },
  },
};

const rise: Variants = {
  closed: { opacity: 0, y: 32 },
  open: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.8 } },
};

const horizon: Variants = {
  closed: { opacity: 0, scale: 0.86 },
  open: { opacity: 1, scale: 1, transition: { type: "spring", bounce: 0, duration: 1.4 } },
};

type MenuOverlayProps = {
  id: string;
  open: boolean;
  /** A link was followed. The page scrolls to its section. */
  onNavigate: () => void;
  /** Closed with Escape. Focus should return to the menu button. */
  onDismiss: () => void;
};

/** Full-screen menu under the header bar, with the black hole's rim glowing in the corner. */
export function MenuOverlay({ id, open, onNavigate, onDismiss }: MenuOverlayProps) {
  useEffect(() => {
    if (!open) return;

    // Hold the page still and out of reach while the menu covers it.
    const root = document.documentElement;
    const pageContent = document.querySelectorAll<HTMLElement>("main, footer");
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbar}px`;
    pageContent.forEach((element) => (element.inert = true));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      root.style.overflow = "";
      document.body.style.paddingRight = "";
      pageContent.forEach((element) => (element.inert = false));
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onDismiss]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <m.div
            id={id}
            variants={panel}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 overflow-x-clip overflow-y-auto overscroll-contain bg-midnight pt-(--header-height)"
          >
            <m.div
              aria-hidden
              variants={horizon}
              className="pointer-events-none fixed right-0 bottom-0 size-[110vmin] translate-x-[38%] translate-y-[46%] portrait:bottom-32 portrait:size-[45svh] portrait:translate-x-[55%] portrait:translate-y-0 rounded-full bg-deep-teal shadow-[0_0_0_1.5px_rgb(255_241_224/0.85),0_0_70px_8px_rgb(216_247_154/0.55),0_0_220px_40px_rgb(54_209_155/0.16)]"
            />

            <div className="relative flex min-h-full flex-col px-(--gutter) desktop:px-18">
              <nav
                aria-label="Main"
                className="mx-auto flex w-full max-w-[clamp(1232px,80vw,1536px)] grow flex-col justify-between gap-12 pt-10 pb-8 tablet:pt-14 tablet:pb-12 short:gap-4 short:pt-4 short:pb-5"
              >
                <ul className="group/menu flex flex-col items-start">
                  {site.menu.map((item) => (
                    <m.li key={item.href} variants={rise}>
                      <a
                        href={item.href}
                        onClick={onNavigate}
                        className="group/link relative block whitespace-nowrap py-[0.12em] font-heading text-[min(36px,9.2vw)] leading-[1.05] tracking-[-0.04em] transition-opacity duration-250 ease-out-soft group-hover/menu:opacity-45 hover:opacity-100! focus-visible:opacity-100! tablet:text-[64px] desktop:text-[min(calc(84*var(--u)),12svh)] short:text-[min(48px,11svh)]"
                      >
                        {item.label}
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden
                          className="absolute top-1/2 left-full ml-[0.3em] size-[0.6em] -translate-x-3 -translate-y-1/2 text-mint opacity-0 transition-[translate,opacity] duration-250 ease-out-soft group-hover/link:translate-x-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:opacity-100"
                        >
                          <path d="M7 7h10v10M7 17 17 7" />
                        </svg>
                      </a>
                    </m.li>
                  ))}
                </ul>

                <m.div
                  variants={rise}
                  className="flex flex-col items-start gap-3 text-sm tablet:text-base short:flex-row short:gap-8"
                >
                  <a
                    href={`mailto:${site.email}`}
                    className="underline decoration-lime-mist decoration-1 underline-offset-6 transition-colors duration-250 ease-out-soft hover:text-lime-mist"
                  >
                    {site.email}
                  </a>
                  <p className="text-silver">{site.location}</p>
                </m.div>
              </nav>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
