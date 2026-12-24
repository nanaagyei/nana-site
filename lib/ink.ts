/**
 * An ink blot that lands at a point, sits for a moment, then bleeds outward
 * until it covers the viewport. Returned as SVG path strings with identical
 * commands, so the browser can interpolate between them as clip-path keyframes.
 */

const FRAMES = 28;
const EDGE_POINTS = 220;
const DROP_POINTS = 14;
const DROPS = 16;

type Random = () => number;
type Point = [number, number];

/** Sum of whole-number waves, so the edge meets itself at 360 degrees. Roughly -1 to 1. */
function wave(random: Random, frequencies: number[]) {
  const parts = frequencies.map((f) => ({ f, phase: random() * Math.PI * 2, size: 0.6 + random() * 0.4 }));
  const total = parts.reduce((sum, p) => sum + p.size, 0);
  return (angle: number) => parts.reduce((sum, p) => sum + p.size * Math.sin(p.f * angle + p.phase), 0) / total;
}

/** A closed curve through the midpoints of the given points. */
function smooth(points: Point[]) {
  const at = (i: number) => points[(i + points.length) % points.length] as Point;
  const mid = (a: Point, b: Point) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M${mid(at(-1), at(0))}`;
  for (let i = 0; i < points.length; i++) d += `Q${at(i)[0].toFixed(1)} ${at(i)[1].toFixed(1)} ${mid(at(i), at(i + 1))}`;
  return `${d}Z`;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (n: number) => 1 - (1 - clamp(n)) ** 3;

export function inkFrames(x: number, y: number, width: number, height: number, random: Random = Math.random): string[] {
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const lobes = wave(random, [2, 3, 5]);
  const fingers = wave(random, [9, 14, 19, 23]);
  const fibres = wave(random, [37, 53, 71]);

  const edge = Array.from({ length: EDGE_POINTS }, (_, i) => {
    const angle = (i / EDGE_POINTS) * Math.PI * 2;
    // Fingers only push outward: ink runs along the paper, it doesn't retreat.
    const uneven = 0.16 * lobes(angle) + 0.5 * Math.max(0, fingers(angle)) ** 2 + 0.018 * fibres(angle);
    return { cos: Math.cos(angle), sin: Math.sin(angle), uneven };
  });
  const least = 1 + Math.min(...edge.map((e) => e.uneven));
  // Large enough that the shortest direction still passes the farthest corner.
  const full = (reach * 1.04) / least;

  const drops = Array.from({ length: DROPS }, () => {
    const angle = random() * Math.PI * 2;
    const away = 90 + random() * reach * 0.75;
    const shape = wave(random, [2, 3]);
    return {
      x: x + Math.cos(angle) * away,
      y: y + Math.sin(angle) * away,
      away,
      size: 5 + random() ** 2 * 34,
      edge: Array.from({ length: DROP_POINTS }, (_, i) => {
        const a = (i / DROP_POINTS) * Math.PI * 2;
        return [Math.cos(a) * (1 + 0.22 * shape(a)), Math.sin(a) * (1 + 0.22 * shape(a))] as Point;
      }),
    };
  });

  return Array.from({ length: FRAMES + 1 }, (_, frame) => {
    const t = frame / FRAMES;
    const blot = 46 * easeOut(t / 0.16);
    const spread = clamp((t - 0.08) / 0.92) ** 1.9;
    const radius = blot + Math.max(0, full - 46) * spread;

    const blob = smooth(edge.map((e) => [x + e.cos * radius * (1 + e.uneven), y + e.sin * radius * (1 + e.uneven)]));
    // A splash lands when the front is about halfway to it, and is swallowed later.
    const splashes = drops.map((d) => {
      const size = d.size * easeOut((radius - d.away * 0.45) / (d.away * 0.35));
      return smooth(d.edge.map(([ex, ey]) => [d.x + ex * size, d.y + ey * size]));
    });
    return blob + splashes.join("");
  });
}
