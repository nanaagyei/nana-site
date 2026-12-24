"use client";

import { useEffect, useRef } from "react";
import Image, { getImageProps } from "next/image";
import { CELL, monoFont, RAMP } from "@/lib/glyphs";
import { cn } from "@/lib/utils";

/** A project's screenshot typed out in the sky's characters. The real picture shows through when its panel is active. */
export function ProjectPicture({ src, live = false, bare = false }: { src: string; live?: boolean; /** Without the shade that titles sit on. */ bare?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gone = false;
    let timer = 0;
    const picture = new window.Image();
    const draw = async () => {
      const font = await monoFont(10.5, 500);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (gone || !w || !picture.naturalWidth) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const cw = CELL.w * 0.8;
      const ch = CELL.h * 0.8;
      const cols = Math.ceil(w / cw);
      const rows = Math.ceil(h / ch);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const s = small.getContext("2d", { willReadFrequently: true })!;
      const scale = Math.max(w / picture.naturalWidth, h / picture.naturalHeight);
      s.scale(cols / w, rows / h);
      s.drawImage(picture, (w - picture.naturalWidth * scale) / 2, 0, picture.naturalWidth * scale, picture.naturalHeight * scale);
      const data = s.getImageData(0, 0, cols, rows).data;
      const lights = Array.from({ length: cols * rows }, (_, i) => (data[i * 4]! * 0.3 + data[i * 4 + 1]! * 0.59 + data[i * 4 + 2]! * 0.11) / 255);
      // Light screenshots are inverted, so the drawing is always light on night.
      const pale = lights.reduce((a, b) => a + b, 0) / lights.length > 0.5;
      const g = canvas.getContext("2d")!;
      g.scale(ratio, ratio);
      g.font = font;
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let i = 0; i < lights.length; i++) {
        const v = Math.min(0.999, (pale ? 1 - lights[i]! : lights[i]!) * 1.5 + 0.1);
        const glyph = RAMP[Math.floor(v * RAMP.length)]!;
        g.fillStyle = `rgb(${120 + v * 135} ${105 + v * 95} ${92 + v * 55})`;
        g.fillText(glyph, ((i % cols) + 0.5) * cw, (Math.floor(i / cols) + 0.5) * ch);
      }
    };
    picture.onload = () => void draw();
    // One character needs one pixel, so the smallest useful copy will do.
    picture.src = getImageProps({ src, alt: "", width: 320, height: 200 }).props.src;
    // Panels change width while they open; redraw once they have stopped.
    const resize = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void draw(), 180);
    });
    resize.observe(canvas);
    return () => {
      gone = true;
      window.clearTimeout(timer);
      resize.disconnect();
    };
  }, [src]);

  return (
    <>
      <span className="absolute inset-0 bg-[#171513]" />
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width: 768px) 60vw, 100vw"
        className={cn("panel-picture object-cover object-top", live && "panel-live")}
      />
      {bare ? null : <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#111110] via-[#111110]/85 via-40% to-transparent to-85% lg:via-[#111110]/55 lg:via-25% lg:to-60%" />}
    </>
  );
}
