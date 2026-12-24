"use client";

import { useEffect, useRef } from "react";
import { clamp, day, glide, hourAt, mix, setChapter, smooth } from "@/lib/day";
import { CELL, monoFont, RAMP } from "@/lib/glyphs";

const VERTEX = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float ratio; uniform float time; uniform float hour; uniform float dark;
uniform float scroll; uniform float calm; uniform vec3 sun; uniform vec3 pointer; uniform sampler2D glyphs;
out vec4 color;

const vec2 CELL = vec2(${CELL.w}., ${CELL.h}.);
const float STEPS = ${RAMP.length}.;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return v; }
vec3 hex(int c){ return vec3(float(c >> 16 & 255), float(c >> 8 & 255), float(c & 255)) / 255.; }

void main(){
  vec2 px = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec2 cell = floor(px / CELL);
  vec2 at = (cell + .5) * CELL;
  vec2 in_ = fract(px / CELL);
  float v = px.y / size.y;

  float golden = smoothstep(0., 1., hour) * (1. - smoothstep(1., 1.9, hour));
  float night = max(smoothstep(1.1, 1.9, hour), dark) * (1. - smoothstep(2.2, 2.9, hour));
  float dawn = smoothstep(2.1, 3., hour);

  // The sky itself.
  vec3 top = mix(hex(0xfcfcfb), hex(0xffeadd), golden);
  vec3 low = mix(hex(0xfff3ea), hex(0xffc09a), golden);
  top = mix(top, hex(0x0f0f0e), night);
  low = mix(low, mix(hex(0x1a1411), hex(0x2b1a12), golden * dark), night);
  top = mix(top, hex(0xffb185), dawn);
  low = mix(low, hex(0xff5a1f), dawn);
  vec3 sky = mix(top, low, smoothstep(.1, 1., v));

  // Clouds drift; the pointer parts them.
  vec2 away = at - pointer.xy;
  float near = exp(-dot(away, away) / 16000.) * pointer.z;
  vec2 q = vec2(at.x * .0032 - time * .018, (at.y + scroll * .22) * .0085);
  q += normalize(away + .01) * near * .55;
  float cloud = smoothstep(.47, .86, fbm(q + .6 * fbm(q * 1.7 + time * .01)));
  cloud *= 1. - near;
  float amount = cloud * mix(mix(.95, .85, golden), .22, night);
  amount = mix(amount, cloud * .8, dawn);

  // Stars come out in the gaps, and blink between characters.
  float h = hash(cell + .5);
  float star = step(.985, h) * (.2 + .42 * (.5 + .5 * sin(time * (.5 + fract(h * 91.) * 1.6) + h * 400.)));
  star *= night * (1. - dawn) * (1. - .8 * smoothstep(.6, 1., v));

  // Light around the sun, and around the pointer after dark.
  float glow = exp(-max(0., distance(at, sun.xy) - sun.z) / (sun.z * .55 + 1.)) * step(1., sun.z);
  float torch = near * night * (.25 + .5 * hash(cell + floor(time * 3.)));

  float ink = clamp(max(max(amount, star), max(glow * .5 * (.5 + .5 * noise(at * .03 + time * .3)), torch)), 0., .999);
  float mark = texture(glyphs, vec2((floor(ink * STEPS) + in_.x) / STEPS, in_.y)).r;

  vec3 daylight = mix(hex(0xc9c5bf), hex(0xf0895a), max(golden, glow));
  vec3 starlight = mix(hex(0x8d857b), hex(0xffc58f), max(star, max(torch, glow)));
  vec3 glyphInk = mix(mix(daylight, starlight, night), hex(0xffe0c8), dawn);
  color = vec4(mix(sky, glyphInk, mark * mix(.8, 1., night) * mix(1., .55, dawn) * calm * mix(1., .45, night)), 1.);

  // The sun, with characters turning over on its face. After dark it is a low copper moon, dark enough for the name to cross it.
  if (sun.z > 1.) {
    float edge = smoothstep(.75, -.75, distance(px, sun.xy) - sun.z);
    float churn = fbm(vec2(at.x, at.y * .8) * .018 + vec2(time * .06, -time * .04));
    float face = texture(glyphs, vec2((floor(clamp(churn * 1.25, 0., .999) * STEPS) + in_.x) / STEPS, in_.y)).r;
    vec3 body = mix(hex(0xff5a1f), hex(0xb8431a), dark);
    vec3 grain = mix(hex(0xd8400c), hex(0xe0703f), dark);
    color.rgb = mix(color.rgb, mix(body, grain, face * .8), edge);
  }

  // Sunrise: the disc climbs out from under the last section.
  if (dawn > 0.) {
    float big = min(size.x * .36, size.y * .44);
    vec2 centre = vec2(size.x * (size.x < 768. ? .62 : .7), size.y + big * mix(1.2, .1, smoothstep(2.3, 3., hour)));
    float gap = distance(at, centre) - big;
    float rough = smoothstep(.75, -.75, distance(px, centre) - big);
    color.rgb = mix(color.rgb, hex(0xffe9d6), rough * dawn);
    float rim = gap > 0. ? exp(-gap / 70.) * dawn : 0.;
    float r = texture(glyphs, vec2((floor(clamp(rim * noise(at * .05 - time * .4) * 1.4, 0., .999) * STEPS) + in_.x) / STEPS, in_.y)).r;
    color.rgb = mix(color.rgb, hex(0xfff6ee), r * .8);
    float boil = fbm(at * .016 + vec2(time * .05, -time * .06));
    float skin = texture(glyphs, vec2((floor(clamp(boil * 1.2, 0., .999) * STEPS) + in_.x) / STEPS, in_.y)).r;
    color.rgb = mix(color.rgb, hex(0xffcfa8), skin * rough * dawn * .8);
  }
}`;

function glyphAtlas(ratio: number, font: string) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(CELL.w * ratio) * RAMP.length;
  c.height = Math.ceil(CELL.h * ratio);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  [...RAMP].forEach((ch, i) => g.fillText(ch, (i + 0.5) * (c.width / RAMP.length), c.height / 2));
  return c;
}

/**
 * The homepage's one background: a sky drawn in type characters, whose hour follows the scroll.
 * Sections put `data-hour` markers on the page; between two markers the hour runs from one to the other.
 * On the homepage it also moves the sun, which leaves the hero and lands as the dot in the logo.
 * Other pages pass `sun={false}` and stay at one hour.
 */
export function Sky({ sun = true }: { sun?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const dot = dotRef.current;
    if (!canvas || !dot) return;
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });

    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    const at = (name: string) => uniforms[name] ?? null;
    let ready = false;
    let gone = false;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);

    if (gl) {
      const shader = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        return s;
      };
      const program = gl.createProgram();
      gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.useProgram(program);
        uniforms = Object.fromEntries(["size", "ratio", "time", "hour", "dark", "scroll", "calm", "sun", "pointer"].map((n) => [n, gl.getUniformLocation(program, n)]));
        void monoFont(13 * ratio).then((font) => {
          if (gone) return;
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, glyphAtlas(ratio, font));
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          ready = true;
          canvas.style.opacity = "1";
          root.dataset.sky = "";
        });
      }
    }

    // A phone may take the graphics away in the background. The page then falls back to plain grounds, as it does without WebGL.
    const onLost = () => {
      ready = false;
      canvas.style.opacity = "0";
      delete root.dataset.sky;
    };
    canvas.addEventListener("webglcontextlost", onLost);

    let w = 0;
    let h = 0;
    let marks: { y: number; hour: number }[] = [];
    let chapters: { y: number; name: string }[] = [];
    const measure = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl?.viewport(0, 0, canvas.width, canvas.height);
      const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
      marks = [...document.querySelectorAll<HTMLElement>("[data-hour]")].map((el) => ({ y: top(el), hour: Number(el.dataset.hour) })).sort((a, b) => a.y - b.y);
      chapters = [...document.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => ({ y: top(el), name: el.dataset.chapter! })).sort((a, b) => a.y - b.y);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener("resize", measure);

    const pointer = { x: -999, y: -999, tx: -999, ty: -999, on: 0, target: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!pointer.target) { pointer.x = e.clientX; pointer.y = e.clientY; }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.target = 1;
    };
    const onLeave = () => { pointer.target = 0; };
    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);

    let state = "";
    const setSun = (next: string) => {
      if (next === state) return;
      state = next;
      root.dataset.sun = next;
    };

    let frame = 0;
    let shown = -1;
    let last = 0;
    let drawn = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const isDark = root.classList.contains("dark");

      // Long jumps are not played back.
      shown = still || shown < 0 || Math.abs(y - shown) > h * 2.5 ? y : glide(shown, y, dt);
      const middle = y + h / 2;
      const hour = hourAt(marks, shown + h / 2);
      day.hour = hour;
      let name = chapters[0]?.name ?? "";
      for (const c of chapters) if (middle >= c.y) name = c.name;
      setChapter(name);

      // The sun: resting in the hero, then shrinking up into the logo.
      const narrow = w < 768;
      const rest = { x: w * (narrow ? 0.7 : 0.69), y: h * (narrow ? 0.34 : 0.38), r: Math.min(w * (narrow ? 0.23 : 0.15), h * 0.24) };
      const p = !sun || still ? (!sun || y > h * 0.7 ? 1 : 0) : clamp(shown / (h * 0.9));
      day.fold = p;
      const mark = document.querySelector("[data-mark-dot]")?.getBoundingClientRect();
      const e = smooth(p);
      const to = mark ? { x: mark.left + mark.width / 2, y: mark.top + mark.height / 2, r: mark.width / 2 } : { x: 40, y: 40, r: 3 };
      day.sun.x = mix(rest.x, to.x, e);
      day.sun.y = mix(rest.y + day.pull, to.y, e) - Math.sin(e * Math.PI) * h * 0.04;
      day.sun.r = mix(rest.r, to.r, 1 - (1 - e) ** 1.6);
      setSun(p >= 1 ? "home" : "out");
      // Behind the letters it is part of the sky; once it is small it has to pass over the navigation.
      const lifted = p > 0.55 && p < 1;
      // Without a drawn sky this plain disc is the sun all the way.
      const plain = !ready && sun && p < 1;
      dot.style.visibility = lifted || plain ? "visible" : "hidden";
      dot.style.zIndex = lifted ? "" : "0";
      if (lifted || plain) dot.style.transform = `translate(${day.sun.x}px, ${day.sun.y}px) scale(${day.sun.r / 50}) translate(-50%, -50%)`;

      if (!gl || !ready || document.hidden || day.covered) return;
      // Clouds need no more than 30 frames a second; the sun and the hour follow every frame of a scroll.
      if (!(p > 0 && p < 1) && !day.pull && now - drawn < 31) return;
      if (still && drawn && state === "home" && now - drawn < 200) return;
      drawn = now;
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 9);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 9);
      pointer.on += (pointer.target - pointer.on) * Math.min(1, dt * 6);
      const sink = clamp(day.pull / (h * 0.4));
      gl.uniform2f(at("size"), w, h);
      gl.uniform1f(at("ratio"), ratio);
      gl.uniform1f(at("time"), still ? 40 : now / 1000);
      // Pulling the sun down brings evening with it.
      gl.uniform1f(at("hour"), isDark ? hour : hour + sink * 1.35);
      gl.uniform1f(at("dark"), isDark ? 1 - sink * 0.75 : 0);
      gl.uniform1f(at("scroll"), y);
      // Fainter on pages that are read.
      gl.uniform1f(at("calm"), sun ? 1 : 0.45);
      gl.uniform3f(at("sun"), day.sun.x, day.sun.y, lifted || p >= 1 ? 0 : day.sun.r);
      gl.uniform3f(at("pointer"), pointer.x, pointer.y, still ? 0 : pointer.on);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      delete root.dataset.sun;
      delete root.dataset.sky;
      setChapter("");
      day.covered = false;
      day.pull = 0;
      day.fold = 0;
    };
  }, [sun]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 -z-10 size-full opacity-0 transition-opacity duration-700" />
      <span ref={dotRef} aria-hidden="true" className="sun-dot invisible fixed top-0 left-0 z-[55] size-[100px] origin-top-left rounded-full" />
    </>
  );
}
