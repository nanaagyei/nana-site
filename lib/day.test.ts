import { describe, expect, it } from "vitest";
import { glide, hourAt } from "./day";

describe("hourAt", () => {
  const marks = [{ y: 100, hour: 0 }, { y: 200, hour: 1 }, { y: 400, hour: 2 }];

  it("is morning on a page without markers", () => expect(hourAt([], 500)).toBe(0));
  it("holds the first hour before the first marker", () => expect(hourAt([{ y: 100, hour: 2 }], 0)).toBe(2));
  it("runs from one hour to the next between markers", () => {
    expect(hourAt(marks, 150)).toBeCloseTo(0.5);
    expect(hourAt(marks, 300)).toBeCloseTo(1.5);
  });
  it("holds the last hour after the last marker", () => expect(hourAt(marks, 9000)).toBe(2));
  it("survives two markers at the same height", () => {
    expect(hourAt([{ y: 100, hour: 0 }, { y: 100, hour: 2 }], 100)).toBe(2);
  });
});

describe("glide", () => {
  it("follows, a little behind", () => {
    const next = glide(0, 100, 1 / 60);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(20);
  });
  it("moves the same distance at 60 and 120 frames a second", () => {
    let slow = 0;
    let fast = 0;
    for (let i = 0; i < 30; i++) slow = glide(slow, 100, 1 / 60);
    for (let i = 0; i < 60; i++) fast = glide(fast, 100, 1 / 120);
    expect(slow).toBeCloseTo(fast, 5);
  });
  it("arrives exactly, and stays", () => {
    let v = 0;
    for (let i = 0; i < 180; i++) v = glide(v, 1, 1 / 60, 0.001);
    expect(v).toBe(1);
    expect(glide(1, 1, 1 / 60)).toBe(1);
  });
});
