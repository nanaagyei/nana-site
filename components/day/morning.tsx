"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { ArrowDown } from "lucide-react";
import { clamp, day, mix, smooth } from "@/lib/day";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { profile } from "@/lib/profile";
import { setTheme } from "@/components/theme-toggle";

/** The sun can be taken hold of. Pulled below the horizon it brings the night, and the moon brings the day back. */
function SunHandle() {
  const ref = useRef<HTMLDivElement>(null);
  const grab = useRef<{ y: number } | null>(null);
  const settle = useRef(0);

  // On a touch screen a swipe down at the top of the page pulls the sun; any other swipe scrolls as usual.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let from: number | null = null;
    let pulling = false;
    const start = (e: TouchEvent) => { from = e.touches.length === 1 ? e.touches[0]!.clientY : null; pulling = false; };
    const move = (e: TouchEvent) => {
      if (from === null || !e.cancelable) return;
      pulling ||= window.scrollY <= 0 && e.touches[0]!.clientY > from;
      if (pulling) e.preventDefault();
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const el = ref.current;
      if (!el) return;
      const { x, y, r } = day.sun;
      const off = window.scrollY > window.innerHeight * 0.25;
      el.style.visibility = off ? "hidden" : "visible";
      if (!off) el.style.transform = `translate(${x - r}px, ${y - r}px)`;
      el.style.width = el.style.height = `${r * 2}px`;
    };
    frame = requestAnimationFrame(follow);
    // It sags once and springs back, which is the only sign that it can be moved.
    const sag = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : window.setTimeout(() => {
      const start = performance.now();
      const dip = (now: number) => {
        const t = clamp((now - start) / 1500);
        day.pull = window.innerHeight * 0.075 * Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5) * Math.exp(-t * 4.5) * Math.cos(t * 9) * 1.6;
        if (t < 1) settle.current = requestAnimationFrame(dip);
        else day.pull = 0;
      };
      if (window.scrollY < 20 && !grab.current && !day.pull) settle.current = requestAnimationFrame(dip);
    }, 2200);
    return () => {
      window.clearTimeout(sag);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(settle.current);
      delete document.documentElement.dataset.pulling;
    };
  }, []);

  const release = () => {
    if (!grab.current) return;
    grab.current = null;
    delete document.documentElement.dataset.pulling;
    const from = day.pull;
    if (from > window.innerHeight * 0.24) {
      // Over the edge: it goes on down, and what comes up is the other one.
      const start = performance.now();
      const under = window.innerHeight * 0.9;
      const set = (now: number) => {
        const t = clamp((now - start) / 260);
        day.pull = mix(from, under, t * t);
        if (t < 1) { settle.current = requestAnimationFrame(set); return; }
        setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");
        const rise = performance.now();
        const up = (n: number) => {
          const u = clamp((n - rise) / 900);
          day.pull = under * (1 - u) ** 4;
          if (u < 1) settle.current = requestAnimationFrame(up);
          else day.pull = 0;
        };
        settle.current = requestAnimationFrame(up);
      };
      settle.current = requestAnimationFrame(set);
      return;
    }
    let v = 0;
    let at = performance.now();
    const spring = (now: number) => {
      const dt = Math.min(0.032, (now - at) / 1000);
      at = now;
      v += (-170 * day.pull - 15 * v) * dt;
      day.pull += v * dt;
      if (Math.abs(day.pull) + Math.abs(v) > 0.5) settle.current = requestAnimationFrame(spring);
      else day.pull = 0;
    };
    settle.current = requestAnimationFrame(spring);
  };

  return (
    // The navigation has the same switch as a labelled button, so this stays out of the way of the keyboard.
    <div
      ref={ref}
      aria-hidden="true"
      className="invisible fixed top-0 left-0 z-10 cursor-grab rounded-full select-none active:cursor-grabbing"
      // Without this the drag also selects the words underneath.
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        window.getSelection()?.removeAllRanges();
        document.documentElement.dataset.pulling = "";
        cancelAnimationFrame(settle.current);
        e.currentTarget.setPointerCapture(e.pointerId);
        grab.current = { y: e.clientY - day.pull };
      }}
      onPointerMove={(e) => {
        if (!grab.current) return;
        const d = e.clientY - grab.current.y;
        day.pull = d < 0 ? d * 0.25 : d;
      }}
      onPointerUp={release}
      onPointerCancel={release}
    />
  );
}

export function Morning() {
  const word = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();

  // The big word folds up into the small one in the navigation.
  useEffect(() => {
    const el = word.current;
    if (!el || reduce) return;
    const root = document.documentElement;
    const letters = [...el.children] as HTMLElement[];
    const weight = letters.map(() => 300);
    const pointer = { x: -9999, y: -9999 };
    let from = { left: 0, top: 0, height: 1 };
    const measure = () => {
      el.style.transform = "";
      const box = el.getBoundingClientRect();
      from = { left: box.left, top: box.top + window.scrollY, height: parseFloat(getComputedStyle(el).fontSize) };
    };
    measure();
    void document.fonts.ready.then(measure);
    // A finger leaves no pointer behind, so letters it thickened would stay thick.
    const onMove = (e: globalThis.PointerEvent) => { if (e.pointerType !== "mouse") return; pointer.x = e.clientX; pointer.y = e.clientY; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", measure);
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const y = window.scrollY;
      const p = day.fold;
      const target = document.querySelector<HTMLElement>("[data-wordmark]");
      const home = p >= 1 || !target;
      root.dataset.word = home ? "home" : "out";
      el.style.visibility = home ? "hidden" : "visible";
      if (home) return;
      if (p === 0) {
        el.style.transform = "";
        letters.forEach((l, i) => {
          const box = l.getBoundingClientRect();
          const d = Math.hypot(pointer.x - (box.left + box.width / 2), pointer.y - (box.top + box.height / 2));
          const goal = 300 + 480 * Math.exp(-(d * d) / 42000);
          if (Math.abs(goal - weight[i]!) < 0.5) return;
          const next = weight[i]! + (goal - weight[i]!) * 0.14;
          weight[i] = next;
          l.style.fontWeight = next.toFixed(0);
        });
        return;
      }
      letters.forEach((l, i) => { if (weight[i] !== 300) { weight[i] = 300; l.style.fontWeight = "300"; } });
      const e = smooth(p);
      const box = target.getBoundingClientRect();
      const scale = Math.exp(mix(0, Math.log(parseFloat(getComputedStyle(target).fontSize) / from.height), e));
      const left = mix(from.left, box.left, e);
      const top = mix(from.top - y * (1 - e), box.top, e);
      el.style.transform = `translate(${left - from.left}px, ${top - from.top + y}px) scale(${scale})`;
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", measure);
      delete root.dataset.word;
      el.style.transform = "";
      el.style.visibility = "";
    };
  }, [reduce]);

  return (
    <section data-chapter="Morning" className="relative flex min-h-svh flex-col justify-end px-4 pb-8 sm:px-8 sm:pb-10">
      <i data-hour="0" className="absolute top-[60svh]" />
      <SunHandle />
      <p
        ref={word}
        aria-hidden="true"
        className="pointer-events-none relative z-20 -ml-[0.045em] w-max origin-top-left font-display text-[min(43vw,74svh)] leading-[0.95] font-light tracking-[-0.055em] select-none"
      >
        {[..."nana"].map((l, i) => <span key={i} className="inline-block">{l}</span>)}
      </p>
      <div className="relative z-20 mt-4 flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        <h1 className="text-[1.75rem] leading-[1.15] font-normal tracking-[-0.03em] sm:text-[2.25rem]">
          {profile.name}
          <span className="block text-ink-soft">{profile.fields}</span>
        </h1>
        <p className="flex flex-wrap items-center gap-x-6 text-lg">
          <a href="#work" className="group/link inline-flex min-h-11 items-center gap-2 font-medium link">
            See the work <ArrowDown className="size-5" aria-hidden />
          </a>
        </p>
      </div>
    </section>
  );
}
