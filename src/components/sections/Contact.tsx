import { ThreadField } from "@/components/effects/ThreadField";
import { ContactForm } from "@/components/sections/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { WordReveal } from "@/components/ui/WordReveal";
import { site } from "@/content/site";

const { contact } = site;

export function Contact() {
  return (
    <section
      id="contact"
      className="section-light overflow-x-clip pt-12 pb-160 desktop:pt-[calc(54*var(--u))] desktop:pb-[calc(656*var(--u))]"
    >
      <ThreadField className="absolute inset-x-0 bottom-1.5 h-174 desktop:bottom-[calc(30*var(--u))] desktop:h-[calc(695*var(--u))]" />
      <div className="section-width relative flex flex-col items-center text-center">
        <h2 className="font-heading text-[min(42px,9.8vw)] leading-none tracking-[-0.021em] text-midnight tablet:text-[72px] desktop:text-[calc(85*var(--u))]">
          <WordReveal text={contact.title} />
        </h2>
        <Reveal className="mt-3 flex w-full flex-col items-center tablet:mt-6 desktop:mt-[calc(24*var(--u))]">
          <p className="max-w-[21.5em] leading-[1.38] tablet:max-w-none text-sage-deep tablet:text-lg desktop:text-[calc(19.3*var(--u))]">
            {contact.text[0]}
            <br /> {contact.text[1]}
          </p>
        </Reveal>
        <Reveal delay={0.1} className="mt-8 w-full tablet:mt-11 desktop:mt-[calc(48*var(--u))]">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
