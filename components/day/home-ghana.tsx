"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useSheet, type SheetProject } from "@/components/day/sheet";
import { clamp, day, glide, mix, smooth } from "@/lib/day";
import { CELL, monoFont, RAMP } from "@/lib/glyphs";
import { cn } from "@/lib/utils";

const PHOTO = "/images/photos/boat.webp";
const WORD = "Ghana";

/** Fixed noise per cell, so the picture always breaks up the same way, forwards or back. */
const grain = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * The word is a window onto the photo. Scrolling flies through the stem of the h until the photo is everything;
 * later the photo turns into characters and those scatter into the night sky behind it.
 */
export function HomeGhana({ projects }: { projects: SheetProject[] }) {
  const stage = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const { open } = useSheet();

  useEffect(() => {
    const el = stage.current;
    const canvas = canvasRef.current;
    const text = words.current;
    const g = canvas?.getContext("2d");
    if (!el || !canvas || !text || !g) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let gone = false;
    const photo = new window.Image();
    photo.src = PHOTO;
    let w = 0;
    let h = 0;
    let ratio = 1;
    let family = "";
    let cols = 0;
    let rows = 0;
    const typed = document.createElement("canvas");
    const scratch = document.createElement("canvas");
    const mask = document.createElement("canvas");
    let last = -1;

    const cover = (c: CanvasRenderingContext2D, zoom: number, W = w, H = h) => {
      const s = Math.max(W / photo.naturalWidth, H / photo.naturalHeight) * zoom;
      const pw = photo.naturalWidth * s;
      const ph = photo.naturalHeight * s;
      // The boat sits right of centre, so a tall screen keeps to that side.
      c.drawImage(photo, clamp(W / 2 - pw * (W < H ? 0.72 : 0.5), W - pw, 0), (H - ph) / 2, pw, ph);
    };
    const shade = (c: CanvasRenderingContext2D, dusk: number) => {
      const fade = c.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0, `rgb(17 14 12 / ${0.1 + dusk * 0.3})`);
      fade.addColorStop(0.45, `rgb(17 14 12 / ${0.05 + dusk * 0.35})`);
      fade.addColorStop(1, `rgb(17 14 12 / ${0.25 + dusk * 0.6})`);
      c.fillStyle = fade;
      c.fillRect(0, 0, w, h);
    };

    /** The whole photo once, in characters. */
    const typeset = async () => {
      const font = await monoFont(12.5, 600);
      if (gone) return;
      cols = Math.ceil(w / CELL.w);
      rows = Math.ceil(h / CELL.h);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const s = small.getContext("2d", { willReadFrequently: true })!;
      s.scale(cols / w, rows / h);
      cover(s, 1);
      const data = s.getImageData(0, 0, cols, rows).data;
      typed.width = canvas.width;
      typed.height = canvas.height;
      const t = typed.getContext("2d")!;
      t.scale(ratio, ratio);
      t.font = font;
      t.textAlign = "center";
      t.textBaseline = "middle";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const light = (data[i]! * 0.3 + data[i + 1]! * 0.59 + data[i + 2]! * 0.11) / 255;
          const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(light * 1.25 * RAMP.length))]!;
          if (ch === " ") continue;
          t.fillStyle = `rgb(${Math.min(255, data[i]! * 1.25)} ${data[i + 1]! * 1.05} ${data[i + 2]! * 0.9})`;
          t.fillText(ch, (x + 0.5) * CELL.w, (y + 0.5) * CELL.h);
        }
      }
      last = -1;
    };

    const measure = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = scratch.width = Math.round(w * ratio);
      canvas.height = scratch.height = Math.round(h * ratio);
      family = getComputedStyle(document.documentElement).getPropertyValue("--font-mona").trim() || "sans-serif";
      last = -1;
      if (photo.complete && photo.naturalWidth) void typeset();
    };

    /** Cells below the front are kept; the front climbs down the screen, ragged. */
    const keep = (c: CanvasRenderingContext2D, front: number) => {
      mask.width = cols;
      mask.height = rows;
      const m = mask.getContext("2d")!;
      const data = m.createImageData(cols, rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        if (grain(x, y) * 0.55 + (y / rows) * 0.45 > front) data.data[(y * cols + x) * 4 + 3] = 255;
      }
      m.putImageData(data, 0, 0);
      c.globalCompositeOperation = "destination-in";
      c.imageSmoothingEnabled = false;
      c.drawImage(mask, 0, 0, cols * CELL.w, rows * CELL.h);
      c.imageSmoothingEnabled = true;
      c.globalCompositeOperation = "source-over";
    };

    const draw = (p: number) => {
      const zoom = clamp(p / 0.38);
      const dusk = smooth((p - 0.36) / 0.34);
      const out = clamp((p - 0.76) / 0.24);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, w, h);
      if (out < 1) {
        cover(g, mix(1.25, 1, smooth(p / 0.5)));
        shade(g, dusk);
      }
      if (zoom < 1) {
        const e = zoom * zoom * (1.6 - 0.6 * zoom);
        // Letters gain weight as they come closer, the way they would in a lens.
        g.font = `${Math.round(mix(320, 800, e))} 200px ${family}`;
        g.letterSpacing = "-8px";
        g.textBaseline = "alphabetic";
        const size = g.measureText(WORD).width;
        const before = g.measureText("G").width;
        const hBox = g.measureText("h");
        const stem = g.measureText("l");
        const stemWidth = stem.actualBoundingBoxRight + stem.actualBoundingBoxLeft;
        const anchor = { x: before - hBox.actualBoundingBoxLeft + stemWidth / 2, y: -62 };
        const start = Math.min((w * 0.88) / size, (h * 0.8) / 200);
        const end = (Math.max(w, h * 0.75) * 1.25) / stemWidth;
        const scale = start * (end / start) ** e;
        const sx = w / 2 - (size * start) / 2 + anchor.x * start;
        const sy = h / 2 + 52 * start + anchor.y * start;
        const pan = smooth(zoom * 1.5);
        g.globalCompositeOperation = "destination-in";
        g.save();
        g.translate(mix(sx, w / 2, pan), mix(sy, h / 2, pan));
        g.scale(scale, scale);
        g.fillStyle = "#000";
        g.fillText(WORD, -anchor.x, -anchor.y);
        g.restore();
        g.globalCompositeOperation = "source-over";
      }
      if (out > 0 && cols) {
        keep(g, out * 1.9);
        const s = scratch.getContext("2d")!;
        s.setTransform(ratio, 0, 0, ratio, 0, 0);
        s.globalCompositeOperation = "source-over";
        s.clearRect(0, 0, w, h);
        s.drawImage(typed, 0, 0, w, h);
        keep(s, out * 1.9 - 0.85);
        g.globalCompositeOperation = "destination-over";
        g.drawImage(scratch, 0, 0, w, h);
        g.globalCompositeOperation = "source-over";
      }
      const shown = smooth((p - 0.4) / 0.1) * (1 - smooth((p - 0.72) / 0.06));
      text.style.opacity = String(shown);
      text.style.transform = `translateY(${(1 - smooth((p - 0.4) / 0.1)) * 40}px)`;
      text.inert = shown < 0.5;
    };

    let frame = 0;
    let before = 0;
    let p = -1;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      if (!photo.naturalWidth || !w) return;
      const box = el.getBoundingClientRect();
      const goal = clamp(-box.top / Math.max(1, box.height - h));
      const off = box.top > h || box.bottom < 0;
      p = off || p < 0 ? goal : glide(p, goal, dt, 0.0003);
      day.covered = !off && p >= 0.385 && p <= 0.755 && box.top <= 0 && box.bottom >= h;
      if (off || Math.abs(p - last) < 0.0002) return;
      last = p;
      draw(p);
    };
    text.style.opacity = "0";
    measure();
    photo.onload = () => { void typeset(); };
    void document.fonts.ready.then(() => { last = -1; });
    const resize = new ResizeObserver(measure);
    resize.observe(canvas);
    frame = requestAnimationFrame(loop);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      day.covered = false;
    };
  }, []);

  return (
    <section ref={stage} data-chapter="Ghana" className="dark relative text-ink motion-safe:h-[520svh]">
      <i data-hour="1" className="absolute top-0 motion-safe:top-[218svh]" />
      <i data-hour="2" className="absolute top-[60%] motion-safe:top-[351svh]" />
      <div className="sticky top-0 h-svh overflow-hidden">
        <Image src={PHOTO} alt="" fill sizes="100vw" className="object-cover object-[72%_50%] motion-safe:hidden" />
        <span className="absolute inset-0 bg-linear-to-t from-[#110e0c]/90 to-[#110e0c]/35 motion-safe:hidden" />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full motion-reduce:hidden" />
        <div ref={words} className="absolute inset-0 flex flex-col justify-end px-4 pb-5 sm:px-8 sm:pb-8">
          <h2 className="max-w-[15ch] font-display text-[clamp(2.6rem,6.6vw,6.5rem)] leading-none font-light tracking-[-0.04em]">
            Back home, I run the tech for a health nonprofit.
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-2 sm:mt-9 sm:grid-cols-3 sm:gap-3 lg:max-w-[70rem]">
            {projects.map((p, i) => (
              <li key={p.slug} className={cn(i === 0 && "max-sm:col-span-2")}>
                <button type="button" onClick={(e) => open(p.slug, e.currentTarget)} className={`panel group relative block w-full cursor-pointer overflow-hidden rounded-2xl text-left sm:h-[min(34svh,17rem)] ${i === 0 ? "h-44" : "h-28"}`}>
                  <Image
                    src={p.cover!}
                    alt={p.photo ?? ""}
                    fill
                    sizes="(min-width: 640px) 28rem, 100vw"
                    className={cn("object-cover transition-transform duration-700 ease-out-expo motion-safe:group-hover:scale-[1.04]", p.photo ? "object-[50%_80%] sm:object-top" : "object-top")}
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-[#110e0c]/90 via-[#110e0c]/60 via-40% sm:via-[#110e0c]/25 sm:via-45% to-transparent" />
                  <span className="absolute inset-x-3 bottom-2.5 text-base leading-tight font-medium sm:inset-x-4 sm:bottom-3 sm:text-2xl">{p.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-soft">
            Keta, Ghana. Photo by{" "}
            <a className="underline underline-offset-2" href="https://www.flickr.com/photos/22294215@N06/14403979648" target="_blank" rel="noopener noreferrer">michael pollak</a>,{" "}
            <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, cropped and darkened.
          </p>
        </div>
      </div>
    </section>
  );
}
