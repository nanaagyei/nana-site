"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { clamp, glide, smooth } from "@/lib/day";
import { PHOTOS } from "@/lib/photos";

/** A lit doorway in the night. Walking towards it, the club becomes the whole room. */
export function Jazz() {
  const stage = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = stage.current;
    const door = room.current;
    const image = picture.current;
    const text = words.current;
    if (!el || !door || !image || !text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = -1;
    let before = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      const box = el.getBoundingClientRect();
      const h = window.innerHeight;
      if (box.top > h || box.bottom < 0) { last = -1; return; }
      // Starts while the section is still arriving, so the doorway is already opening when it settles.
      const goal = clamp((h * 0.35 - box.top) / (box.height - h * 0.85));
      const p = last < 0 ? goal : glide(last, goal, dt, 0.0003);
      if (p === last) return;
      last = p;
      const open = smooth(p / 0.62);
      const narrow = window.innerWidth < 768;
      const side = (1 - open) * (narrow ? 26 : 38);
      door.style.clipPath = `inset(${(1 - open) * 20}% ${side}% ${(1 - open) * 16}% ${side}% round ${(1 - open) * 12}rem ${(1 - open) * 12}rem 0 0)`;
      // The band plays left of centre, so the doorway opens on them.
      image.style.transform = `translateX(${narrow ? 0 : (1 - open) * 24}%) scale(${1.35 - open * 0.35})`;
      const said = smooth((p - 0.42) / 0.2);
      text.style.opacity = String(said);
      text.style.transform = `translateY(${(1 - said) * 50}px)`;
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section ref={stage} data-chapter="After hours" className="relative motion-safe:h-[280svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={room} className="absolute inset-0 [mask-image:linear-gradient(#000_72%,transparent)]">
          <div ref={picture} className="absolute inset-0">
            <Image src={PHOTOS.jazz.src} alt={PHOTOS.jazz.alt} fill sizes="(max-aspect-ratio: 1/1) 180vh, 100vw" className="object-cover object-[27%_50%]" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#111110] to-transparent" />
        </div>
        <h2 ref={words} className="absolute bottom-[7svh] left-4 font-display text-[clamp(3.4rem,11.5vw,11rem)] leading-[0.95] font-light tracking-[-0.045em] sm:left-8">After hours, jazz.</h2>
      </div>
    </section>
  );
}
