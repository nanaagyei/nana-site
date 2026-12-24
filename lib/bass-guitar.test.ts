import { describe, expect, it } from "vitest";
import { fretAt, fretX, layOut, nut } from "./bass-guitar";

describe.each([[1280, 576], [390, 456]])("a bass %i wide", (w, h) => {
  const b = layOut(w, h);

  it("plays open strings over the body", () => expect(fretAt(b, b.bridge - 10)).toBe(0));
  it("plays the fret in front of the finger", () => {
    for (let n = 1; n <= 11; n++) {
      expect(fretAt(b, fretX(b, n) - 0.5)).toBe(n);
      expect(fretAt(b, fretX(b, n) + 0.5)).toBe(n + 1);
    }
  });
  it("never leaves the neck", () => {
    expect(fretAt(b, nut(b) - 200)).toBe(1);
    for (let x = 0; x < w; x += 7) expect(fretAt(b, x)).toBeLessThanOrEqual(16);
  });
});
