"use client";

import { useEffect, useRef } from "react";
import { monoFont, RAMP } from "@/lib/glyphs";
import { clamp } from "@/lib/day";

/** A hot coffee, drawn in characters. */
export function Cup() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const cw = 7;
    const ch = 11;
    let font = "";
    let frame = 0;
    let drawn = 0;

    const draw = (time: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      g.font = font;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const dark = document.documentElement.classList.contains("dark");
      const R = w * 0.29;
      const cx = w * 0.44;
      const cy = h * 0.5;
      for (let py = ch / 2; py < h; py += ch) {
        for (let px = cw / 2; px < w; px += cw) {
          const x = (px - cx) / R;
          const y = (py - cy) / R;
          let light = -1;
          let coffee = false;
          let mist = false;
          const rim = x * x + (y / 0.25) ** 2;
          const wide = 1 - 0.34 * clamp(y / 1.2) ** 2.4;
          if (rim < 1) {
            const c = x ** 2 + (y / 0.22) ** 2;
            if (c < 0.86) { coffee = true; light = 0.75 + 0.2 * Math.sin(x * 5 + time * 1.2 + y * 9); }
            else light = 0.3 - x * 0.12;
          } else if (y > 0 && y < 1.2 + 0.1 * Math.sqrt(Math.max(0, 1 - (x / wide) ** 2)) && Math.abs(x) < wide) {
            const u = x / wide;
            light = 0.45 + 0.5 * clamp(Math.sqrt(1 - u * u) * 0.8 - u * 0.45);
          } else {
            const ring = Math.hypot(x - 0.98, (y - 0.52) * 0.92);
            if (x > 0.85 && ring < 0.44 && ring > 0.25) light = 0.62;
            else if (y > 1.12 && (x / 1.5) ** 2 + ((y - 1.3) / 0.17) ** 2 < 1) light = 0.42 - x * 0.12;
          }
          if (light < 0 && y < 0) {
            const up = -y / 1.7;
            const sway = Math.sin(up * 5 - time * 1.1) * 0.22 * up + Math.sin(up * 11 - time * 1.9) * 0.08;
            const a = Math.exp(-(((x - sway - 0.28) / (0.1 + up * 0.16)) ** 2));
            const b = Math.exp(-(((x - sway * 1.3 + 0.3) / (0.09 + up * 0.18)) ** 2));
            const puff = (a + b) * (0.6 + 0.4 * Math.sin(up * 14 - time * 2.6 + x * 3)) * clamp(1 - up);
            if (puff > 0.08) { light = clamp(puff * 0.75); mist = true; }
          }
          if (light < 0) continue;
          g.fillStyle = coffee ? (dark ? "#ff8a4d" : "#d8430d") : mist ? (dark ? "#a08a78" : "#b0774f") : dark ? "#f1dfcf" : "#4a2412";
          g.fillText(RAMP[clamp(1 + Math.floor(clamp(light, 0, 0.99) * (RAMP.length - 1)), 1, RAMP.length - 1)]!, px, py);
        }
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - drawn < 48) return;
      drawn = now;
      draw(still ? 2 : now / 1000);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e?.isIntersecting) frame = requestAnimationFrame(loop);
    });
    void monoFont(11, 600).then((f) => { font = f; seen.observe(canvas); });
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="block h-72 w-60 sm:h-84 sm:w-72" />;
}
