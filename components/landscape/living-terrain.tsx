"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const VERTEX = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time; uniform vec2 hill; uniform vec3 pulse; uniform float unit;
uniform vec3 paper; uniform vec3 ink; uniform vec3 signal;
out vec4 color;

float ground(vec2 q){
  float t = time * .06;
  vec2 w = q + .45 * vec2(sin(q.y*1.3 + t*1.7), cos(q.x*1.1 - t*1.3));
  float z = sin(w.x*1.25 + t) * cos(w.y*1.45 - t*.8);
  z += .5 * sin(w.x*2.1 - w.y*1.6 + t*1.4 + 1.3);
  z += .22 * cos(w.x*3.4 + w.y*2.7 - t);
  z *= .5;
  vec2 d = q - hill;
  z += 1.9 * exp(-dot(d,d) * 2.2);
  float r = length(q - pulse.xy);
  z += .45 * exp(-pulse.z*1.6) * exp(-pow((r - pulse.z*1.9) * 3.2, 2.));
  return z;
}

void main(){
  vec2 q = (gl_FragCoord.xy - .5*size) / unit;
  float level = (ground(q) + .9) * 6.5;
  // Only the hill stands high enough to take colour.
  float warm = clamp((floor(level) - 11.) / 5., 0., 1.);
  vec3 c = mix(paper, signal, warm);
  float edge = abs(fract(level - .5) - .5) / fwidth(level);
  float major = step(.5, 1. - abs(sign(mod(floor(level + .5), 4.))));
  float line = 1. - smoothstep(.3 + major*.3, 1.15 + major*.4, edge);
  color = vec4(mix(c, ink, line * (.2 + .35*major)), 1.);
}`;

/** The hero's ground: contour lines that drift, ripple where they are pressed, and rise into one coloured hill that follows the pointer. */
export function LivingTerrain({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { size: u("size"), time: u("time"), hill: u("hill"), pulse: u("pulse"), unit: u("unit") };
    const inks = { paper: u("paper"), ink: u("ink"), signal: u("signal") };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    const rest = { x: 0, y: 0 };
    const hill = { x: 0, y: 0, toX: 0, toY: 0 };
    const pulse = { x: 0, y: 0, age: 99 };
    let unit = 1;
    let time = 8;
    let last = 0;
    let frame = 0;
    let visible = false;

    function draw(now: number) {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!still) time += dt;
      pulse.age += dt;
      const ease = 1 - Math.exp(-dt * 3.5);
      hill.x += (hill.toX - hill.x) * ease;
      hill.y += (hill.toY - hill.y) * ease;
      gl!.uniform2f(uniforms.size, canvas!.width, canvas!.height);
      gl!.uniform1f(uniforms.unit, unit);
      gl!.uniform1f(uniforms.time, time);
      gl!.uniform2f(uniforms.hill, hill.x, hill.y);
      gl!.uniform3f(uniforms.pulse, pulse.x, pulse.y, Math.min(pulse.age, 20));
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (!still) wake();
    }
    function wake() {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    }

    // Colours come from the page, so the map follows the theme.
    const paint = () => {
      const css = getComputedStyle(canvas);
      for (const [name, token] of [["paper", "--ground"], ["ink", "--ink"], ["signal", "--signal"]] as const) {
        const hex = css.getPropertyValue(token).trim();
        const at = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
        gl.uniform3f(inks[name], at(1), at(3), at(5));
      }
      wake();
    };
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    paint();

    const resize = new ResizeObserver(() => {
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      unit = Math.max(canvas.height / 3.6, canvas.width / 6.4);
      const halfW = canvas.width / unit / 2;
      const halfH = canvas.height / unit / 2;
      rest.x = halfW * 0.42;
      rest.y = halfH * 0.36;
      hill.x = hill.toX = rest.x;
      hill.y = hill.toY = rest.y;
      gl.viewport(0, 0, canvas.width, canvas.height);
      wake();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      last = 0;
      wake();
    });
    seen.observe(canvas);

    const place = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [
        ((e.clientX - box.left) * ratio - canvas.width / 2) / unit,
        ((box.bottom - e.clientY) * ratio - canvas.height / 2) / unit,
      ] as const;
    };
    const onMove = (e: PointerEvent) => {
      const at = place(e);
      hill.toX = at[0];
      hill.toY = at[1];
    };
    const onLeave = () => {
      hill.toX = rest.x;
      hill.toY = rest.y;
    };
    const onDown = (e: PointerEvent) => {
      const at = place(e);
      pulse.x = at[0];
      pulse.y = at[1];
      pulse.age = 0;
    };
    // Words sit over the map, so listen on the section around it.
    const area = canvas.closest("section") ?? canvas;
    if (!still) {
      area.addEventListener("pointermove", onMove);
      area.addEventListener("pointerleave", onLeave);
      area.addEventListener("pointerdown", onDown);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      seen.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={cn("size-full", className)} />;
}
