"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { MuteToggle } from "@/components/motion/mute-toggle";
import { bass } from "@/lib/bass";
import { drawBass, fretAt, fretX, layOut, nut } from "@/lib/bass-guitar";
import { clamp } from "@/lib/day";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { monoFont, RAMP } from "@/lib/glyphs";
import { PHOTOS } from "@/lib/photos";

type Toy = "soccer" | "tennis" | "chess";
const PICTURES = { soccer: PHOTOS.stadium, tennis: PHOTOS.tennis, chess: null };

const PHI = (1 + Math.sqrt(5)) / 2;
// The twelve dark patches of a football sit on the corners of an icosahedron.
const PATCHES = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]])).map((v) => v.map((n) => n / Math.hypot(1, PHI)) as [number, number, number]);

/** Radius of a pawn at height t, 0 at the top and 1 at the foot. */
function pawn(t: number) {
  if (t < 0 || t > 1) return 0;
  if (t < 0.36) return Math.sqrt(Math.max(0, 0.18 ** 2 - (t - 0.18) ** 2)) * 1.5;
  if (t < 0.43) return 0.3;
  if (t < 0.76) return 0.13 + (t - 0.43) * 0.42;
  if (t < 0.84) return 0.34;
  return 0.42;
}

/**
 * A bass guitar across the page, and something from the weekend to drop on it.
 * The pointer plucks the strings, fretted on the neck and open over the body; the ball can be thrown, and plays what it lands on.
 */
export function Otherwise() {
  const [toy, setToy] = useState<Toy>("soccer");
  const [muted, setMuted] = useState(true);
  const reduce = useReducedMotion();
  const picture = PICTURES[toy];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ toy: "soccer" as Toy, muted: true, drop: 0, strum: 0 });

  useEffect(() => { live.current.muted = muted; }, [muted]);
  useEffect(() => { live.current.toy = toy; }, [toy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let font = "";
    const strings = [0, 1, 2, 3].map((i) => ({ y: 0, x: 0, left: 0, amp: 0, age: 9, speed: 46 - i * 5, side: 1 }));
    const ball = { x: 0, y: -80, vx: 60, vy: 0, r: 60, spin: 0, held: false };
    let guitar = layOut(1, 1);
    const drawing = document.createElement("canvas");
    let dropped = -1;
    let strummed = 0;
    const measure = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      guitar = layOut(w, h);
      strings.forEach((s, i) => { s.y = guitar.middle + (i - 1.5) * guitar.gap; s.left = nut(guitar); s.x = guitar.bridge - 1; });
      drawing.width = canvas.width;
      drawing.height = canvas.height;
      const d = drawing.getContext("2d")!;
      d.scale(ratio, ratio);
      drawBass(d, guitar);
      ball.r = Math.min(70, w * 0.14);
      if (still) { ball.x = w * 0.62; ball.y = strings[0]!.y - ball.r; }
    };
    measure();
    void monoFont(11, 600).then((f) => { font = f; if (still) draw(); });

    const pluck = (i: number, x: number, force: number) => {
      const s = strings[i]!;
      const fret = fretAt(guitar, x);
      s.left = fret ? fretX(guitar, fret) : nut(guitar);
      s.x = clamp(x, s.left + 8, guitar.bridge - 8);
      s.amp = clamp(Math.abs(force), 3, 20);
      s.age = 0;
      s.side = force < 0 ? -1 : 1;
      if (!live.current.muted) bass.pluck(i, clamp(Math.abs(force) / 30, 0.25, 1), fret);
    };

    /** How far string i is pushed down at x. */
    const bend = (i: number, x: number) => {
      const s = strings[i]!;
      if (x <= s.left || x >= guitar.bridge) return 0;
      const shape = x < s.x ? (x - s.left) / (s.x - s.left) : (guitar.bridge - x) / (guitar.bridge - s.x);
      return s.side * s.amp * Math.exp(-s.age * 1.9) * Math.cos(s.age * s.speed) * shape;
    };

    function draw() {
      if (!g) return;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      g.drawImage(drawing, 0, 0, w, h);
      const from = Math.max(0, nut(guitar));
      strings.forEach((s, i) => {
        g.beginPath();
        const quiet = s.amp * Math.exp(-s.age * 1.9) < 0.15;
        g.moveTo(from, s.y);
        if (!quiet) for (let x = from; x < guitar.bridge; x += 8) g.lineTo(x, s.y + bend(i, x));
        g.lineTo(guitar.bridge, s.y);
        g.lineWidth = 1.1 + i * 0.7;
        g.strokeStyle = quiet ? "#d9d0c4" : "#fff1e0";
        g.stroke();
      });
      if (!font) return;
      g.font = font;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const cw = 7;
      const ch = 11;
      const kind = live.current.toy;
      const R = ball.r;
      const cos = Math.cos(ball.spin);
      const sin = Math.sin(ball.spin);
      for (let y = -R * 1.25; y <= R * 1.25; y += ch) {
        for (let x = -R * 1.25; x <= R * 1.25; x += cw) {
          let light = -1;
          let hot = false;
          if (kind === "chess") {
            // A pawn tumbling: turn the cell back into the pawn's own upright space.
            const u = (x * cos + y * sin) / (R * 2.3);
            const v = (-x * sin + y * cos) / (R * 2.3) + 0.5;
            const r = pawn(v);
            if (r && Math.abs(u) < r) light = 0.2 + 0.8 * Math.sqrt(1 - (u / r) ** 2) * (0.75 - u / r / 4);
          } else {
            const nx = x / R;
            const ny = y / R;
            const d = nx * nx + ny * ny;
            if (d >= 1) continue;
            const nz = Math.sqrt(1 - d);
            // Rolling turns the ball about the axis that points at the viewer's right, plus a fixed tilt.
            const px = nx * cos + nz * sin;
            const pz = -nx * sin + nz * cos;
            const py = ny * 0.92 - pz * 0.39;
            const qz = ny * 0.39 + pz * 0.92;
            light = 0.35 + 0.65 * clamp(nx * -0.4 + ny * -0.55 + nz * 0.73);
            if (kind === "soccer") {
              const close = Math.max(...PATCHES.map((c) => c[0] * px + c[1] * py + c[2] * qz));
              if (close > 0.93) light *= 0.22;
            } else {
              const seam = Math.abs(py - 0.62 * Math.sin(2 * Math.atan2(px, qz)));
              hot = true;
              if (seam < 0.09) { light = 1; hot = false; }
              else light *= 0.8;
            }
          }
          if (light < 0) continue;
          // Solid behind the characters, so the guitar does not show through.
          g.fillStyle = "#14110f";
          g.fillRect(ball.x + x - cw / 2, ball.y + y - ch / 2, cw + 0.5, ch + 0.5);
          g.fillStyle = hot ? `rgb(255 ${110 + light * 60} ${60 + light * 40} / ${0.35 + light * 0.65})` : `rgb(255 ${225 + light * 20} ${200 + light * 40} / ${0.25 + light * 0.75})`;
          g.fillText(RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(light * (RAMP.length - 1)))]!, ball.x + x, ball.y + y);
        }
      }
    }

    const pointer = { x: 0, y: 0, t: 0, vx: 0, vy: 0, inside: false };
    const local = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const onDown = (e: PointerEvent) => {
      const at = local(e);
      if (Math.hypot(at.x - ball.x, at.y - ball.y) < ball.r * 1.25) {
        ball.held = true;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = "grabbing";
      }
      Object.assign(pointer, at, { t: e.timeStamp, inside: true });
    };
    const onMove = (e: PointerEvent) => {
      const at = local(e);
      const dt = Math.max(1, e.timeStamp - pointer.t) / 1000;
      pointer.vx = (at.x - pointer.x) / dt;
      pointer.vy = (at.y - pointer.y) / dt;
      if (ball.held) {
        ball.x = at.x;
        ball.y = Math.min(at.y, h - ball.r);
      } else if (pointer.inside && !still) {
        strings.forEach((s, i) => { if ((pointer.y - s.y) * (at.y - s.y) < 0) pluck(i, at.x, Math.sign(at.y - pointer.y) * clamp(Math.abs(pointer.vy) / 50, 6, 18)); });
      }
      if (!ball.held) canvas.style.cursor = Math.hypot(at.x - ball.x, at.y - ball.y) < ball.r ? "grab" : "";
      Object.assign(pointer, at, { t: e.timeStamp, inside: true });
      if (still) draw();
    };
    const onUp = () => {
      if (ball.held && !still) {
        ball.vx = clamp(pointer.vx, -1400, 1400);
        ball.vy = clamp(pointer.vy, -1500, 1500);
      }
      ball.held = false;
      canvas.style.cursor = "";
    };
    const onLeave = () => { pointer.inside = false; };
    // Throwing the ball must not select the words above it.
    const noSelect = (e: Event) => e.preventDefault();
    canvas.addEventListener("mousedown", noSelect);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    const resize = new ResizeObserver(() => { measure(); if (still) draw(); });
    resize.observe(canvas);

    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (dropped !== live.current.drop) {
        dropped = live.current.drop;
        Object.assign(ball, { x: w * (0.35 + Math.random() * 0.35), y: -ball.r, vx: (Math.random() - 0.5) * 240, vy: 0, held: false });
      }
      if (strummed !== live.current.strum) {
        strummed = live.current.strum;
        strings.forEach((_, i) => window.setTimeout(() => pluck(i, guitar.bridge - 120 * guitar.u, 18), i * 95));
      }
      strings.forEach((s) => { s.age += dt; });
      if (!ball.held) {
        ball.vy += 1500 * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        const floor = strings[0]!.y - ball.r * (live.current.toy === "chess" ? 1.1 : 1);
        if (ball.y > floor && ball.vy > 0) {
          if (ball.vy > 130) {
            // A hard landing reaches further down the strings.
            const reach = clamp(Math.floor(ball.vy / 420), 0, 3);
            pluck(Math.min(reach, 3), ball.x, ball.vy / 32);
            strings[0]!.left = nut(guitar);
            strings[0]!.x = clamp(ball.x, nut(guitar) + 8, guitar.bridge - 8);
            strings[0]!.amp = clamp(ball.vy / 55, 3, 18);
            strings[0]!.age = 0;
            strings[0]!.side = 1;
            ball.vy *= -0.74;
          } else ball.vy = 0;
          ball.y = floor;
        }
        if (ball.vy === 0) ball.vx *= 1 - 0.9 * dt;
        if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.8; }
        if (ball.x > w - ball.r) { ball.x = w - ball.r; ball.vx = -Math.abs(ball.vx) * 0.8; }
      }
      ball.spin -= (ball.vx * dt) / ball.r;
      draw();
    };
    // Nothing moves until it is on screen.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e?.isIntersecting && !still) { last = performance.now(); frame = requestAnimationFrame(loop); }
    });
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resize.disconnect();
      canvas.removeEventListener("mousedown", noSelect);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const word = "cursor-pointer underline decoration-line decoration-2 underline-offset-[0.14em] transition-colors duration-200 hover:decoration-signal aria-pressed:decoration-signal";
  // The comma stays with its word.
  const pick = (next: Toy) => (
    <span className="whitespace-nowrap"><button type="button" aria-pressed={toy === next} className={word} onClick={() => { setToy(next); live.current.drop++; }}>
      {next}
    </button>,</span>
  );

  return (
    <section data-chapter="Otherwise" className="relative pt-[12svh]">
      <div className="relative z-10 px-4 sm:px-8">
        <h2 className="max-w-[17ch] font-display lg:max-w-[66vw] text-[clamp(2.6rem,6.6vw,6.5rem)] leading-[1.02] font-light tracking-[-0.04em]">
          Otherwise: {pick("soccer")} {pick("tennis")} {pick("chess")} and a{" "}
          <button type="button" className={word} onClick={() => { live.current.strum++; }}>bass guitar</button> that is slowly forgiving me.
        </h2>
        {/* What the chosen word looks like. */}
        <div className="pointer-events-none relative mt-6 h-[14rem] lg:absolute lg:top-0 lg:right-10 lg:mt-0 lg:h-[24rem] lg:w-[25vw]">
          <AnimatePresence initial={false}>
            {picture ? (
              <motion.div
                key={toy}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: -60, rotate: 12, scale: 1.1 }}
                animate={{ opacity: 1, y: 0, rotate: toy === "soccer" ? 3 : -4, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ type: "spring", duration: 0.65, bounce: 0.2 }}
                className={cn("absolute top-0 right-0 bg-white p-1.5 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.8)] sm:p-2", toy === "soccer" ? "w-[20rem] max-w-full lg:w-full" : "w-[7.5rem] lg:w-[11.5rem]")}
              >
                <Image src={picture.src} alt={picture.alt} width={picture.w} height={picture.h} sizes="(min-width: 1024px) 25vw, 20rem" className="block h-auto w-full" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="-mt-10 block h-[54svh] w-full sm:h-[72svh] touch-pan-y select-none sm:-mt-24" />
      <MuteToggle muted={muted} onMutedChange={setMuted} labels={{ mute: "Mute the bass" }} className="absolute right-4 bottom-2 size-11 sm:right-8" />
    </section>
  );
}
