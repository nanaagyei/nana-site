"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Drift } from "@/components/day/drift";
import { Prints, type Laid } from "@/components/day/prints";
import { smooth } from "@/lib/day";
import { ROSES, SMALL_FLOWERS } from "@/lib/photos";
import { cn } from "@/lib/utils";

const TURNS = [-5, 3, -2, 6, -7, 4];
const small = "w-[31vw] sm:w-[12.5rem]";
const TABLE: Laid[] = SMALL_FLOWERS.map((p, i) => ({ ...p, turn: TURNS[i]!, className: cn(small, i % 2 ? "sm:translate-y-5" : "") }));
const MOST = 9;

/** A viewfinder. Scrolling pulls the focus, the shutter takes the picture, and the print lands on the pile below. */
export function Camera() {
  const frame = useRef<HTMLDivElement>(null);
  const sharp = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(0);
  const [taken, setTaken] = useState<Laid[]>([]);
  const [shut, setShut] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const el = frame.current;
    const picture = sharp.current;
    if (!el || !picture || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const settled = requestAnimationFrame(() => setLocked(true));
      return () => cancelAnimationFrame(settled);
    }
    let raf = 0;
    let last = -1;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const box = el.getBoundingClientRect();
      if (box.top > window.innerHeight || box.bottom < 0) return;
      const p = smooth((window.innerHeight * 0.8 - box.top) / (window.innerHeight * 0.5));
      if (p === last) return;
      last = p;
      picture.style.opacity = String(p);
      picture.style.transform = `scale(${1.05 - p * 0.05})`;
      setLocked(p > 0.97);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const take = () => {
    if (shut) return;
    setShut(true);
    window.setTimeout(() => {
      const n = taken.length;
      setTaken((t) => [...t, { ...ROSES[shot]!, id: `shot-${Date.now()}`, turn: TURNS[(n * 5 + 1) % 6]!, className: small }].slice(-(MOST - 6)));
      setShot((s) => (s + 1) % ROSES.length);
      setShut(false);
    }, 130);
  };
  const now = ROSES[shot]!;
  const corner = cn("absolute size-7 transition-colors duration-200 sm:size-10", locked ? "border-[#ff6a33]" : "border-white/80");

  return (
    <section data-chapter="Golden hour" className="relative px-4 pt-[6svh] pb-[24svh] sm:px-8">
      <Drift y={-10}><h2 className="max-w-[14ch] font-display text-[clamp(2.6rem,6.6vw,6.5rem)] leading-none font-light tracking-[-0.04em]">I&apos;m picking the camera back up.</h2></Drift>
      <div ref={frame} className="relative mt-10 aspect-4/5 overflow-hidden rounded-2xl bg-[#1b1613] sm:aspect-3/2 lg:ml-auto lg:max-h-[84svh] lg:w-[78%]">
        <Drift y={-14} className="absolute inset-0" inner="absolute -inset-y-[10%] inset-x-0">
        <Image src={now.src} alt="" fill sizes="20vw" className="scale-110 object-cover blur-xl" />
        <div ref={sharp} className="absolute inset-0 motion-safe:opacity-0">
          <Image src={now.src} alt={now.alt} fill sizes="(min-width: 1024px) 78vw, 100vw" className="object-cover" />
        </div>
        </Drift>
        <span aria-hidden="true" className="absolute top-1/2 left-1/2 h-[42%] w-[48%] -translate-1/2 sm:w-[34%]">
          <span className={cn(corner, "top-0 left-0 border-t-2 border-l-2")} />
          <span className={cn(corner, "top-0 right-0 border-t-2 border-r-2")} />
          <span className={cn(corner, "bottom-0 left-0 border-b-2 border-l-2")} />
          <span className={cn(corner, "right-0 bottom-0 border-r-2 border-b-2")} />
        </span>
        <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[51%] origin-top bg-[#111110] transition-transform ease-out", shut ? "duration-100" : "scale-y-0 duration-200")} />
        <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-[51%] origin-bottom bg-[#111110] transition-transform ease-out", shut ? "duration-100" : "scale-y-0 duration-200")} />
        <button type="button" onClick={take} aria-label="Take the picture" className="press absolute bottom-10 left-1/2 flex size-18 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white sm:right-6 sm:bottom-1/2 sm:left-auto sm:translate-x-0 sm:translate-y-1/2">
          <span className="size-14 rounded-full bg-white" />
        </button>
      </div>
      <Drift y={16} className="relative z-10">
      <Prints label="Photos of flowers I have taken" photos={[...TABLE, ...taken]} className="mt-[-1.25rem] sm:mt-[-5rem] lg:mr-[14%]" />
      </Drift>
      <i data-hour="1" className="absolute top-[45%]" />
    </section>
  );
}
