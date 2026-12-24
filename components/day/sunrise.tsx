import { CopyButton } from "@/components/motion/copy-button";
import { ContactOpener } from "@/components/contact-bubble";
import { Drift } from "@/components/day/drift";
import { SITE } from "@/lib/site";

/** The night ends here, in either theme. */
export function Sunrise() {
  return (
    <>
      <div data-chapter="Sunrise" className="relative h-[90svh]" aria-hidden="true">
        <i data-hour="2" className="absolute top-[14svh]" />
        <i data-hour="3" className="absolute top-[56svh]" />
      </div>
      <section id="connect" className="dawn relative flex min-h-[calc(100svh-10rem)] flex-col px-4 pt-24 sm:min-h-[calc(100svh-6.5rem)] pb-16 sm:px-8">
        <Drift y={22}><h2 className="max-w-[12ch] font-display text-[clamp(3.4rem,11.5vw,11rem)] leading-[0.95] font-light tracking-[-0.045em]">Always happy to connect.</h2></Drift>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <ContactOpener />
          <a href={`mailto:${SITE.email}`} className="inline-flex min-h-12 items-center text-lg font-medium break-all underline decoration-ink/50 underline-offset-4 hover:decoration-2 sm:ml-4">
            {SITE.email}
          </a>
          <CopyButton value={SITE.email} showLabel labels={{ copy: "Copy", copied: "Copied" }} className="h-11 rounded-xl border-ink/40 bg-transparent px-3 text-ink hover:bg-ink/10 hover:text-ink" />
        </div>
      </section>
    </>
  );
}
