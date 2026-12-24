"use client";

import { useRef } from "react";
import Link from "next/link";
import { LivingTerrain } from "@/components/landscape/living-terrain";
import VariableProximity from "@/components/reactbits/variable-proximity";
import { profile } from "@/lib/profile";

const NAME = ["Prince", "Agyei Tuffour"];

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  return (
    <section ref={ref} className="relative isolate flex min-h-[min(100svh,58rem)] flex-col justify-end overflow-hidden bg-field text-on-field">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <LivingTerrain />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-field from-30% to-transparent" />
        {/* Solid ground under the words. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-field from-40% to-transparent" />
      </div>

      <div className="pointer-events-none mx-auto w-full max-w-[1288px] px-4 pt-32 pb-12 sm:px-6 sm:pb-16">
        <h1 className="font-display text-[clamp(3.25rem,17.5vw,8rem)] leading-[0.94] font-light tracking-[-0.045em] text-on-field lg:text-[min(11.4vw,10.25rem)] lg:whitespace-nowrap">
          {NAME.map((part, i) => (
            <span key={part} className="block lg:inline">
              <VariableProximity
                label={part}
                containerRef={ref}
                style={{ fontFamily: "inherit" }}
                radius={220}
                falloff="gaussian"
                fromFontVariationSettings="'wght' 300, 'wdth' 90"
                toFontVariationSettings="'wght' 750, 'wdth' 90"
              />
              {i === 0 ? " " : null}
            </span>
          ))}
        </h1>
        <div className="mt-6 flex flex-col gap-x-12 gap-y-7 lg:flex-row lg:items-baseline lg:justify-between">
          <p className="text-xl max-lg:max-w-[34ch] leading-snug sm:text-2xl">{profile.fields}</p>
          <div className="pointer-events-auto flex flex-wrap items-center gap-3">
            <Link href="#work" className="btn">
              See the work
            </Link>
            <Link href="#connect" className="btn btn-field">
              Get in touch
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
