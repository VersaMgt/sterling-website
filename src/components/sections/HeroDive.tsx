"use client";

import { MotionConfig, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { BlackHole } from "@/components/effects/BlackHole";
import { DiveGauge } from "@/components/effects/DiveGauge";
import { ScrollCue } from "@/components/effects/ScrollCue";
import { Button } from "@/components/ui/Button";
import { PulseDot } from "@/components/ui/PulseDot";
import { site } from "@/content/site";
import { useDiveProgress } from "@/hooks/useDiveProgress";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const { hero, overview } = site;

const rise = (y: number, duration: number, delay: number) => ({
  initial: { opacity: 0.001, y },
  animate: { opacity: 1, y: 0 },
  transition: { type: "spring", bounce: 0, duration, delay } as const,
});

/**
 * Hero and overview share one pinned screen. Scrolling drives the camera into the
 * black hole: the headlines stretch and dissolve, the screen goes dark, and the
 * overview comes into focus on the other side.
 */
export function HeroDive() {
  const progress = useDiveProgress();
  const still = useReducedMotion();
  const blur = (px: number) => `blur(${px}px)`;

  const scrimOpacity = useTransform(progress, [0, 0.32], [1, 0]);
  const cueOpacity = useTransform(progress, [0, 0.06], [1, 0]);
  const cueVisibility = useTransform(progress, (p) => (p > 0.06 ? "hidden" : "visible"));

  const heroOpacity = useTransform(progress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(progress, [0, 0.35], [1, still ? 1 : 0.86]);
  const heroFilter = useTransform(progress, [0, 0.3], [0, still ? 0 : 10]);
  const heroBlur = useTransform(heroFilter, blur);
  const heroVisibility = useTransform(progress, (p) => (p > 0.3 ? "hidden" : "visible"));
  const stretchX = useTransform(progress, [0, 0.3], [1, still ? 1 : 1.35]);
  const stretchY = useTransform(progress, [0, 0.3], [1, still ? 1 : 0.7]);
  const stretch = { scaleX: stretchX, scaleY: stretchY, transformOrigin: "50% 100%" };

  const overviewOpacity = useTransform(progress, [0.8, 0.97], [0, 1]);
  const overviewScale = useTransform(progress, [0.8, 1], [still ? 1 : 0.55, 1]);
  const overviewFilter = useTransform(progress, [0.8, 0.97], [still ? 0 : 14, 0]);
  const overviewBlur = useTransform(overviewFilter, blur);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative h-[320vh]">
        {/* Anchor for "Explore us": where the overview is fully in focus. */}
        <div id="overview" className="absolute top-[220vh]" />

        <div className="sticky top-0 h-screen overflow-clip [--cue-line:clamp(0px,100svh-620px,44px)] [--hole-lift:calc(var(--below-fold)/2)] tablet:[--cue-line:44px] desktop:[--hole-lift:0px] short:[--hole-lift:0px]">
          <BlackHole progress={progress} />

          <m.div
            style={{ opacity: scrimOpacity }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[30%] bg-linear-to-b from-coal/60 to-coal/0"
          />
          <m.div
            style={{ opacity: scrimOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-coal/0 via-coal/85 via-50% to-coal/95 desktop:h-[48%] desktop:via-coal/72 desktop:via-70% desktop:to-coal/90"
          />

          <m.div
            style={{
              opacity: heroOpacity,
              scale: heroScale,
              filter: heroBlur,
              visibility: heroVisibility,
            }}
            className="absolute inset-0 flex flex-col items-center justify-between px-(--gutter) pt-[clamp(20px,14svh-76px,56px)] pb-[calc(68px+var(--cue-line)+var(--below-fold))] tablet:pt-8 desktop:px-8 desktop:pt-10 desktop:pb-37.5 short:pt-5 short:pb-[calc(24px+var(--below-fold))]"
          >
            <m.div {...rise(32, 1.1, 0.15)} className="w-full max-w-[clamp(1216px,80vw,1536px)]">
              {/* `visible`: stays in the page outline after its container is hidden. */}
              <m.h1 style={stretch} className="text-display visible w-fit">
                {hero.headlineTop[0]} <br className="tablet:hidden short:hidden" />
                {hero.headlineTop[1]}
              </m.h1>
            </m.div>

            <m.div
              {...rise(32, 1.1, 0.4)}
              className="flex w-full max-w-[clamp(1216px,80vw,1536px)] flex-col items-start gap-7 tablet:flex-col-reverse tablet:gap-9 desktop:flex-row-reverse desktop:items-end desktop:justify-between short:flex-row-reverse short:items-end short:justify-between"
            >
              <m.p style={stretch} className="text-display w-fit">
                {hero.headlineBottom}
              </m.p>
              <m.div {...rise(16, 0.9, 0.85)} className="flex">
                <Button href="#overview">{hero.action}</Button>
              </m.div>
            </m.div>
          </m.div>

          <m.div
            style={{ opacity: cueOpacity, visibility: cueVisibility }}
            className="absolute inset-x-0 bottom-[calc(8px+var(--below-fold))] flex justify-center desktop:bottom-5 short:hidden"
          >
            <ScrollCue label={hero.scrollCue} />
          </m.div>

          <m.div
            style={{ opacity: overviewOpacity, scale: overviewScale, filter: overviewBlur }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 px-(--gutter) text-center short:gap-3"
          >
            <p className="flex items-center gap-4 max-tablet:mb-2 desktop:mb-4 desktop:text-[calc(12.3px+3.7*var(--u))]">
              <PulseDot />
              {overview.tag}
            </p>
            <h2 className="text-title max-w-220">{overview.title}</h2>
            <p className="text-lead max-w-[calc(700*var(--u))] text-muted">{overview.text}</p>
            <p className="mt-6 font-heading text-[min(36px,8.4vw)] leading-none tracking-[-0.03em] text-slate-teal/70 uppercase desktop:mt-10 desktop:text-[calc(38*var(--u))] short:mt-2 short:text-2xl">
              {overview.launch}
            </p>
          </m.div>

          <DiveGauge progress={progress} label={hero.gauge} />
        </div>
      </section>
    </MotionConfig>
  );
}
