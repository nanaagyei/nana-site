import { describe, expect, it } from "vitest";
import { checkCitations, QUESTIONS, retrieve, topHits } from "./veridex-demo";

describe("Veridex demo", () => {
  it.each(QUESTIONS)("retrieves the source for $id first and never its planted citation", (q) => {
    const hits = retrieve(q.question);
    const top = topHits(hits);
    expect(hits[0]!.passage.id).toBe(q.cites);
    expect(top.some((h) => h.passage.id === q.planted)).toBe(false);
    expect(checkCitations([q.cites, q.planted], top)).toEqual([
      { id: q.cites, valid: true },
      { id: q.planted, valid: false },
    ]);
  });
});
