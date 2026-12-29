import { RoutingDiagram } from "@/components/effects/RoutingDiagram";
import { ArrowSwap } from "@/components/ui/ArrowSwap";
import { PulseDot } from "@/components/ui/PulseDot";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/content/site";

const { strategy, diagram } = site;

export function Strategy() {
  return (
    <section
      id="strategy"
      className="section-light pt-22 tablet:pt-28 desktop:pt-[calc(138*var(--u))]"
    >
      <div className="section-width flex flex-col gap-17 desktop:flex-row desktop:justify-between desktop:gap-10">
        <Reveal className="desktop:w-[calc(552*var(--u))]">
          <p className="text-label text-slate-grey">{strategy.tag}</p>
          <h2 className="mt-7 font-heading text-[36px] leading-[1.1] tracking-[-0.018em] text-success tablet:text-[44px] desktop:mt-[calc(38*var(--u))] desktop:text-[calc(38*var(--u))]">
            {strategy.title}
          </h2>
          <p className="mt-4 font-heading text-2xl leading-[1.1] tracking-[-0.018em] text-pretty text-midnight max-tablet:max-w-86.5 tablet:max-w-170 tablet:text-[34px] desktop:mt-[calc(22*var(--u))] desktop:max-w-none desktop:text-[calc(31.5*var(--u))]">
            {strategy.text}
          </p>
          <a
            href="#contact"
            className="group mt-9 inline-flex items-center gap-3 text-[15px] font-medium text-midnight tablet:text-base desktop:mt-[calc(44*var(--u))] desktop:text-[calc(10.6px+5.8*var(--u))]"
          >
            <span className="border-b border-warm-lime pb-2">{strategy.action}</span>
            <span className="grid size-[calc(30*var(--u))] place-items-center rounded-full bg-mint transition-colors duration-250 ease-out-soft group-hover:bg-lime-mist">
              <ArrowSwap />
            </span>
          </a>
        </Reveal>

        <Reveal
          delay={0.1}
          className="-mx-2.5 tablet:mx-0 tablet:max-w-186 desktop:w-[calc(587*var(--u))] desktop:max-w-none desktop:shrink-0"
        >
          <p className="text-label mb-6 flex items-center gap-4 px-2.5 text-sage-deep tablet:px-0 desktop:mb-3">
            <PulseDot />
            {diagram.title}
          </p>
          <RoutingDiagram />
          <p className="text-label mt-5 flex justify-between px-2.5 text-sage-deep tablet:px-0">
            <span>{diagram.sourcesCaption}</span>
            <span className="max-tablet:hidden">{diagram.outcomesCaption}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
