import type { CSSProperties } from "react";
import { PulseDot } from "@/components/ui/PulseDot";
import { Reveal } from "@/components/ui/Reveal";
import { StepIcon } from "@/components/ui/StepIcon";
import { site } from "@/content/site";

const { delivery } = site;

/** Heights of the little chart in the tag, in pixels. The last bar is highlighted. */
const TAG_BARS = [5, 13, 17, 18, 13, 5, 11, 16, 18, 14, 5, 9, 14, 18];

/** The chart is a wave that repeats every five bars. It rolls to the right, one wave per
    `WAVE_SECONDS`, by starting each bar at its own point in the same rise and fall. */
const WAVE_BARS = 5;
const WAVE_SECONDS = 2.4; // as in --animate-bar-wave
const waveDelay = (index: number) => ((index % WAVE_BARS) / WAVE_BARS - 1) * WAVE_SECONDS;

export function Delivery() {
  return (
    <section
      id="delivery"
      className="section-light pt-38 pb-24 tablet:pt-32 tablet:pb-32 desktop:pt-[calc(184*var(--u))] desktop:pb-[calc(160*var(--u))]"
    >
      <div className="section-width">
        <Reveal>
          <p className="inline-flex h-[max(36px,calc(33*var(--u)))] items-center gap-3 rounded-xs border border-soft-mint/40 bg-soft-mint/35 pr-4 pl-3.5 tablet:pl-4.5 text-sm text-slate-teal desktop:text-[max(14px,calc(13*var(--u)))]">
            <PulseDot />
            <span aria-hidden className="flex items-end gap-[3px]">
              {TAG_BARS.map((height, index) => (
                <span
                  key={index}
                  style={
                    {
                      "--bar": `${height}px`,
                      animationDelay: `${waveDelay(index)}s`,
                    } as CSSProperties
                  }
                  className="h-(--bar) w-0.5 origin-bottom rounded-full bg-soft-mint last:bg-mint motion-safe:h-4.5 motion-safe:animate-bar-wave"
                />
              ))}
            </span>
            {delivery.tag}
          </p>
          <h2 className="mt-7 font-heading text-[28px] leading-[1.2] tracking-[-0.018em] text-balance text-midnight desktop:text-wrap tablet:mt-9 tablet:text-[40px] desktop:max-w-[calc(1290*var(--u))] desktop:mt-[calc(34*var(--u))] desktop:text-[calc(38*var(--u))]">
            {delivery.title}
          </h2>
        </Reveal>

        <ol className="mt-12 grid border-soft-mint max-tablet:border-l tablet:mt-16 tablet:grid-cols-2 tablet:border-t desktop:mt-[calc(68*var(--u))] desktop:grid-cols-4">
          {delivery.steps.map((step, index) => (
            <li
              key={step.title}
              className="border-soft-mint not-last:max-tablet:border-b tablet:max-desktop:odd:border-r tablet:max-desktop:nth-[-n+2]:border-b desktop:not-last:border-r"
            >
              <Reveal
                delay={index * 0.08}
                className="flex flex-col pt-12 pr-6 pb-11 pl-7.5 tablet:py-10 tablet:pl-10 desktop:pt-[calc(38*var(--u))] desktop:pr-6 desktop:pb-[calc(28*var(--u))] desktop:pl-[calc(39*var(--u))]"
              >
                <StepIcon
                  name={step.icon}
                  className="size-16 text-success tablet:order-1 tablet:mt-6 desktop:size-[calc(60*var(--u))]"
                />
                <h3 className="mt-7 flex items-center gap-3 pl-2.5 text-lg font-medium text-midnight tablet:mt-0 desktop:text-[calc(10.6px+5.8*var(--u))]">
                  <span aria-hidden className="size-1.25 rounded-full bg-current" />
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[16em] leading-normal text-slate-grey tablet:order-2 tablet:mt-6 desktop:text-[max(14px,calc(12.6*var(--u)))]">
                  {step.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
