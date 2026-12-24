"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { LivingTerrain } from "@/components/landscape/living-terrain";

/** The visitor has walked off the map. A lens uncovers the ground around the pointer; home is flagged somewhere on it. */
export function NotFoundScene() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - box.left}px`);
      el.style.setProperty("--y", `${e.clientY - box.top}px`);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onMove);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-svh touch-pan-y flex-col justify-end overflow-hidden bg-field-sunk text-on-field [--x:68%] [--y:34%]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(var(--field-line)_1px,transparent_1px),linear-gradient(90deg,var(--field-line)_1px,transparent_1px)] bg-[size:6rem_6rem] opacity-50"
      />
      <div className="absolute inset-0 -z-10 [mask-image:radial-gradient(circle_at_var(--x)_var(--y),#000_min(24vw,11rem),transparent_calc(min(24vw,11rem)+2px))]">
        <LivingTerrain className="absolute inset-0" />
        <span aria-hidden="true" className="absolute top-[63%] left-[78%] flex flex-col items-start">
          <span className="rounded-sm bg-ink px-3 py-1 text-lg text-ground">Home</span>
          <span className="h-10 w-1 bg-on-field" />
        </span>
      </div>

      <div className="pointer-events-none mx-auto w-full max-w-[1288px] px-4 pb-14 sm:px-6">
        <p className="font-display text-[clamp(7rem,30vw,20rem)] leading-[0.8] font-light tracking-[-0.03em]" aria-hidden="true">
          404
        </p>
        <h1 className="mt-8 text-3xl font-light text-on-field sm:text-4xl">You&apos;re off the map.</h1>
        <p className="mt-3 max-w-[40ch] text-lg">This page doesn&apos;t exist. Look around, home is out there somewhere.</p>
        <Link href="/" className="btn pointer-events-auto mt-7">
          Take me home
        </Link>
      </div>
    </section>
  );
}
