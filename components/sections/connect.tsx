import { CopyButton } from "@/components/motion/copy-button";
import { LivingTerrain } from "@/components/landscape/living-terrain";
import { ContactOpener } from "@/components/contact-bubble";
import { SITE } from "@/lib/site";

export function Connect() {
  return (
    <section id="connect" className="relative isolate overflow-hidden border-t border-line bg-field px-4 pt-20 pb-24 text-on-field sm:px-6 sm:pt-28">
      <LivingTerrain
        className="absolute inset-y-0 right-0 -z-10 w-1/2 max-lg:hidden [mask-image:linear-gradient(to_right,transparent,#000_60%)]"
      />
      <div className="mx-auto max-w-[1240px]">
        <h2 className="max-w-[16ch] text-[clamp(2.75rem,7vw,5.25rem)] leading-[1.02] font-light tracking-[-0.035em] text-on-field">
          Got a hard problem? Tell me.
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <ContactOpener />
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex min-h-12 items-center text-lg font-medium break-all underline decoration-on-field/40 underline-offset-4 hover:decoration-signal sm:ml-4"
          >
            {SITE.email}
          </a>
          <CopyButton
            value={SITE.email}
            showLabel
            labels={{ copy: "Copy", copied: "Copied" }}
            className="h-11 rounded-md border-on-field/35 px-3 text-on-field hover:bg-on-field/10 hover:text-on-field"
          />
        </div>
      </div>
    </section>
  );
}
