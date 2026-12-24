"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, glide } from "@/lib/day";
import { cn } from "@/lib/utils";

type Layer = { place: HTMLElement; moves: HTMLElement; x: number; y: number; at: number | null };

const layers = new Set<Layer>();
let frame = 0;
let last = 0;

/** One loop moves every layer on screen, and stops when there are none. */
function tick(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const h = window.innerHeight;
  // Measure everything first, then move everything, so the browser lays the page out once.
  const goals = [...layers].map((l) => {
    const box = l.place.getBoundingClientRect();
    return clamp((box.top + box.height / 2 - h / 2) / h, -1.2, 1.2);
  });
  [...layers].forEach((l, i) => {
    const at = l.at === null ? goals[i]! : glide(l.at, goals[i]!, dt, 0.0004);
    if (at === l.at) return;
    l.at = at;
    // Sideways it only arrives: words are in place well before they are read, and stay.
    const side = Math.max(0, at - 0.12) * l.x;
    l.moves.style.transform = `translate3d(${(side * h) / 100}px, ${(at * l.y * h) / 100}px, 0)`;
  });
  frame = layers.size ? requestAnimationFrame(tick) : 0;
}

/**
 * A layer at its own depth. It rests when it is in the middle of the screen; `y` and `x` say how far away from there
 * it is one screen earlier, in hundredths of the screen's height. Positive `y` is nearer than the page, negative further off.
 * Keep `x` positive: a layer may come in from the right, where nothing is lost, but not from the left.
 */
export function Drift({ x = 0, y = 0, className, inner, inline = false, children }: { x?: number; y?: number; className?: string; inner?: string; /** For use inside a heading. */ inline?: boolean; children: ReactNode }) {
  const place = useRef<HTMLDivElement>(null);
  const moves = useRef<HTMLDivElement>(null);
  const Tag = (inline ? "span" : "div") as "div";

  useEffect(() => {
    if (!place.current || !moves.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer: Layer = { place: place.current, moves: moves.current, x, y, at: null };
    const seen = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          layers.add(layer);
          if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
        } else {
          layers.delete(layer);
          layer.at = null;
        }
      },
      { rootMargin: "30% 0px" },
    );
    seen.observe(place.current);
    return () => { seen.disconnect(); layers.delete(layer); };
  }, [x, y]);

  return (
    <Tag ref={place} className={cn("block", className)}>
      <Tag ref={moves} className={cn("block will-change-transform", inner)}>{children}</Tag>
    </Tag>
  );
}
