"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { site } from "@/content/site";

const MENU_ID = "site-menu";
const LINE =
  "h-0.5 w-4 rounded-xs bg-snow transition-[translate,rotate] duration-350 ease-out-soft motion-reduce:transition-none";

/**
 * Drops in on load, slides away when scrolling down, returns when scrolling up or on focus.
 * The bar stays above the open menu, so its button turns into the close button.
 */
export function Header() {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const dismissMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let travelled = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const delta = window.scrollY - last;
      last = window.scrollY;
      if (last < 4) {
        travelled = 0;
        setHidden(false);
        return;
      }
      if (delta > 0 !== travelled > 0) travelled = 0;
      travelled += delta;
      if (travelled > 3) setHidden(true);
      else if (travelled < -6) setHidden(false);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`sticky top-0 z-50 h-(--header-height) transition-[translate,opacity] [transition-duration:460ms,320ms] ease-out-soft motion-reduce:transition-none ${
          hidden && !menuOpen ? "-translate-y-[110%] opacity-0" : ""
        }`}
      >
        <m.div
          initial={{ opacity: 0.001, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.8, delay: 0.1 }}
          className="h-full border-b border-snow/8 bg-midnight px-(--gutter) desktop:px-18"
        >
          <div className="mx-auto flex h-full max-w-[clamp(1232px,80vw,1536px)] items-center justify-between">
            <a
              href="#top"
              onClick={closeMenu}
              className="font-heading text-[28px] leading-none tablet:text-[calc(24*var(--u))] tracking-[-0.03em] select-none"
            >
              {site.name}
            </a>
            <button
              ref={menuButton}
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex size-[calc(40*var(--u))] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border border-snow/16 transition-colors duration-200 ease-out-soft hover:bg-snow/6"
            >
              <span className={`${LINE} ${menuOpen ? "translate-y-1 rotate-45" : ""}`} />
              <span className={`${LINE} ${menuOpen ? "-translate-y-1 -rotate-45" : ""}`} />
            </button>
          </div>
        </m.div>
      </header>
      <MenuOverlay id={MENU_ID} open={menuOpen} onNavigate={closeMenu} onDismiss={dismissMenu} />
    </>
  );
}
