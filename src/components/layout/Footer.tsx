import { cacheLife } from "next/cache";
import { FooterSky } from "@/components/effects/FooterSky";
import { GlowWord } from "@/components/effects/GlowWord";
import { CurrentYear } from "@/components/ui/CurrentYear";
import { PulseDot } from "@/components/ui/PulseDot";
import { site } from "@/content/site";
import { currentYear } from "@/lib/year";

const { footer } = site;

/** Refreshed daily, so the page stays static but its year does not go stale. */
async function getYear() {
  "use cache";
  cacheLife("days");
  return currentYear();
}

export async function Footer() {
  const year = await getYear();

  return (
    <footer className="footer-fade relative isolate overflow-clip pt-26 pb-11.5 tablet:pt-[calc(140*var(--u))] desktop:pb-[calc(56*var(--u))]">
      <FooterSky className="absolute inset-x-0 top-155 bottom-0 desktop:top-[calc(480*var(--u))]" />

      <div className="relative mx-auto grid gap-y-9 px-(--gutter) tablet:grid-cols-[1fr_auto] desktop:w-[min(calc(1358*var(--u)),100%-80px)] desktop:grid-rows-[calc(151*var(--u))_auto] desktop:gap-y-0 desktop:px-0">
        <div className="text-midnight">
          <p className="font-heading text-[35px] leading-none tracking-[-0.02em] desktop:text-[calc(31*var(--u))]">
            {site.name}
          </p>
          <p className="mt-3.5 max-w-91 text-[15.5px] leading-[1.57] font-medium tracking-[-0.005em] desktop:mt-[calc(9*var(--u))] desktop:max-w-[calc(351*var(--u))] desktop:text-[max(12.6px,calc(12.6*var(--u)))] desktop:leading-[1.52]">
            {footer.text}
          </p>
        </div>

        <nav aria-label="Footer" className="desktop:col-start-2 desktop:row-start-1">
          <ul className="flex flex-col gap-3.5 text-base leading-6 font-medium text-midnight uppercase tablet:items-end desktop:flex-row desktop:gap-[calc(48*var(--u))] desktop:pt-[calc(6*var(--u))] desktop:text-[calc(17.5*var(--u))]">
            {footer.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="underline decoration-transparent decoration-1 underline-offset-6 transition-colors duration-250 ease-out-soft hover:decoration-current"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <address className="mt-2 leading-7 desktop:text-midnight not-italic tablet:col-start-2 tablet:text-right desktop:row-span-2 desktop:row-start-1 desktop:mt-[calc(74*var(--u))] desktop:text-[calc(15.8*var(--u))] desktop:leading-[calc(29.3*var(--u))]">
          <a
            href={`mailto:${site.email}`}
            className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-250 ease-out-soft hover:decoration-current"
          >
            {site.email}
          </a>
          {footer.details.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="text-cool-mist desktop:text-midnight">{footer.company}</p>
        </address>

        <p className="flex h-10 w-fit items-center gap-2.5 rounded-full border border-emerald px-5 text-sm font-medium uppercase desktop:text-midnight max-tablet:-mt-4 tablet:row-start-2 desktop:h-[calc(42*var(--u))] desktop:gap-[calc(12*var(--u))] desktop:px-[calc(20*var(--u))] desktop:text-[calc(15*var(--u))]">
          <PulseDot className="bg-[#a9dd6b]" />
          {site.location}
        </p>
      </div>

      <GlowWord className="mx-auto mt-70 font-heading text-[25vw] leading-none tracking-[-0.009em] desktop:mt-[calc(354*var(--u))] desktop:text-[min(25vw,calc(360*var(--u)))]">
        {site.name}
      </GlowWord>

      <p className="relative mt-79 text-center text-sm text-silver/80 tablet:mt-95 desktop:mt-[calc(336*var(--u))] desktop:text-[max(12px,calc(11*var(--u)))]">
        © <CurrentYear initial={year} /> {footer.company}
      </p>
    </footer>
  );
}
