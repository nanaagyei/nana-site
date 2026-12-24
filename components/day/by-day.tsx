"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Drift } from "@/components/day/drift";
import { useSheet } from "@/components/day/sheet";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";

/** The job, as a joke that works: one letter of the sentence has come loose, and pressing it is the fix. */
export function ByDay() {
  const [fixed, setFixed] = useState(false);
  const reduce = useReducedMotion();
  const { open } = useSheet();

  return (
    <section data-chapter="By day" className="relative overflow-x-clip px-4 pt-[26svh] pb-[20svh] sm:px-8">
      <h2 className="font-display text-[clamp(3.4rem,11.5vw,11rem)] leading-[0.98] font-light tracking-[-0.045em]" aria-label="By day, I test software.">
        <Drift inline x={40}>By day, I test</Drift>
        <Drift inline x={110}><span className="relative inline-block whitespace-nowrap">
          softwar
          <motion.button
            type="button"
            tabIndex={fixed ? -1 : 0}
            aria-label={fixed ? undefined : "Fix the loose letter"}
            aria-hidden={fixed || undefined}
            onClick={() => setFixed(true)}
            initial={false}
            animate={fixed ? { rotate: 0, y: 0 } : reduce ? { rotate: 62, y: "0.1em" } : { rotate: [58, 68, 58], y: "0.1em" }}
            transition={fixed ? { type: "spring", stiffness: 420, damping: 15 } : { rotate: { duration: 2.6, repeat: Infinity, ease: "easeInOut" } }}
            whileHover={fixed ? undefined : { rotate: 40, transition: { duration: 0.2 } }}
            className={fixed ? "pointer-events-none inline-block" : "inline-block cursor-pointer text-signal"}
            style={{ transformOrigin: "12% 78%" }}
          >
            e
          </motion.button>
          .
        </span></Drift>
      </h2>
      <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-xl">
        <p aria-live="polite" className="min-w-[14ch]">{fixed ? "1 passed." : "1 failed."}</p>
        <button type="button" className="link min-h-11 cursor-pointer" onClick={(e) => open("history", e.currentTarget)}>
          Where I&apos;ve worked
        </button>
      </div>
      <i data-hour="0.35" className="absolute top-[30%]" />
    </section>
  );
}
