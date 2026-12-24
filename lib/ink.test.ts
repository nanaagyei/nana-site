import { describe, expect, it } from "vitest";
import { inkFrames } from "./ink";

/** Repeatable stand-in for Math.random. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Distance from the origin of the main blot's nearest edge point. */
function nearestEdge(path: string, x: number, y: number) {
  const blob = path.slice(0, path.indexOf("Z"));
  const ends = [...blob.matchAll(/Q\S+ \S+ (\S+) ([-\d.]+)/g)];
  return Math.min(...ends.map((m) => Math.hypot(Number(m[1]) - x, Number(m[2]) - y)));
}

describe("inkFrames", () => {
  it("keeps the same commands in every frame, so the browser can interpolate", () => {
    const shapes = inkFrames(1200, 32, 1440, 900, seeded(7)).map((d) => d.replace(/[-\d.]+/g, "n"));
    expect(new Set(shapes).size).toBe(1);
  });

  it("starts at nothing and ends past the farthest corner", () => {
    for (const seed of [1, 2, 3, 40, 500]) {
      for (const [x, y, w, h] of [[1320, 32, 1440, 900], [290, 32, 390, 844]] as const) {
        const frames = inkFrames(x, y, w, h, seeded(seed));
        expect(nearestEdge(frames[0] as string, x, y)).toBeLessThan(1);
        const corner = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
        expect(nearestEdge(frames.at(-1) as string, x, y)).toBeGreaterThanOrEqual(corner);
      }
    }
  });
});
