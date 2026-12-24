/**
 * One clock for the homepage. The sky reads the scroll position and keeps this up to date;
 * the sun, the navigation and the photo read it. Hours: 0 morning, 1 golden, 2 night, 3 sunrise.
 */
export const day = {
  hour: 0,
  /** Centre and radius of the sun on screen, in CSS pixels. */
  sun: { x: 0, y: 0, r: 0 },
  /** How far the opening has folded into the navigation, 0 to 1. */
  fold: 0,
  /** How far the visitor is pulling the sun down, in pixels. */
  pull: 0,
  /** The photo hides the sky completely, so the sky need not be drawn. */
  covered: false,
};

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

/**
 * One frame of following `to`, a little behind, at the same pace on any screen. Scroll scenes use it, so a hard flick
 * plays as a movement instead of a jump, while the page itself scrolls exactly as the visitor scrolls it.
 */
export function glide(from: number, to: number, dt: number, near = 0.5) {
  return Math.abs(to - from) <= near ? to : to + (from - to) * Math.exp(-dt / 0.15);
}

/** The hour at height `y` of the page, given the page's markers from top to bottom. */
export function hourAt(marks: { y: number; hour: number }[], y: number) {
  const next = marks.findIndex((m) => m.y > y);
  const b = marks[next];
  const a = next < 0 ? marks.at(-1) : marks[next - 1];
  if (!a) return b?.hour ?? 0;
  return b ? mix(a.hour, b.hour, (y - a.y) / (b.y - a.y)) : a.hour;
}

let chapter = "";
const listeners = new Set<() => void>();

export function setChapter(next: string) {
  if (next === chapter) return;
  chapter = next;
  listeners.forEach((l) => l());
}
export const getChapter = () => chapter;
export function onChapter(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
