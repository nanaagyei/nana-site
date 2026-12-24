"use client";

import { useState } from "react";
import { at } from "@/lib/at";
import { cn } from "@/lib/utils";
import { DemoFrame } from "@/components/demos/demo-frame";
import { DIVERGE_AT, MEAN, RANKS, SAMPLES } from "@/components/stormlog-article/rank-timeline-data";

const W = 600;
const H = 300;
const LOW = 4;
const HIGH = 12;
const LEAK = 2;
const last = SAMPLES.length - 1;
const x = (i: number) => (i / last) * W;
const y = (gb: number) => H - ((gb - LOW) / (HIGH - LOW)) * H;
const line = (values: number[], end: number) => values.slice(0, end + 1).map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");

/** Line labels in percent from the top, pushed apart where the lines run too close to label. */
function spread(items: { rank: number; v: number }[]) {
  const placed: { rank: number; v: number; top: number }[] = [];
  for (const item of [...items].sort((a, b) => a.v - b.v)) {
    const top = (y(item.v) / H) * 100;
    const below = placed.at(-1);
    placed.push({ ...item, top: below ? Math.min(top, below.top - 6) : top + (items.length > 1 ? 3 : 0) });
  }
  return placed;
}

export function StormlogDemo() {
  const [now, setNow] = useState(14);
  const [average, setAverage] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const found = guess === LEAK;
  const labels = spread(average ? [{ rank: -1, v: at(MEAN, now) }] : RANKS.map((r) => ({ rank: r.rank, v: at(r.values, now) })));

  const hint = found
    ? `Yes. GPU 2 starts climbing at sample ${DIVERGE_AT}. The average moves only a quarter as much, so it is easy to miss.`
    : guess !== null
      ? `GPU ${guess} stays level.`
      : average
        ? "This is all most dashboards show. Would you have noticed?"
        : "";

  return (
    <DemoFrame
      title="One of these four GPUs is leaking."
      hint={hint}
      note="An illustration. The numbers are made up to show the pattern Stormlog's diagnostics tab looks for."
      controls={
        <>
          <div className="flex flex-wrap gap-x-6" role="group" aria-label="Which GPU is leaking?">
            {RANKS.map(({ rank }) => (
              <button key={rank} type="button" className="choice" aria-pressed={guess === rank} onClick={() => { setGuess(rank); setAverage(false); if (rank === LEAK) setNow(last); }}>
                GPU {rank}
              </button>
            ))}
          </div>
          <button type="button" className="btn mt-4" onClick={() => { setAverage(!average); setGuess(null); }}>
            {average ? "Show all four" : "Show only the average"}
          </button>
        </>
      }
    >
      <div className="flex items-baseline justify-between text-sm text-ink-soft">
        <span>Memory in use, GB</span>
        <span >Sample {now} of {last}</span>
      </div>
      <div className="relative mt-3 pr-14">
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-64 w-full overflow-visible sm:h-80" aria-hidden="true">
            {[4, 6, 8, 10, 12].map((gb) => (
              <line key={gb} x1="0" x2={W} y1={y(gb)} y2={y(gb)} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            ))}
            {average ? (
              <path d={line(MEAN, now)} fill="none" stroke="var(--ink)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            ) : (
              RANKS.map(({ rank, values }) => (
                <path key={rank} d={line(values, now)} fill="none" stroke={found && rank === LEAK ? "var(--signal)" : "var(--ink)"} strokeWidth={found && rank === LEAK ? 4 : 1.75} opacity={found && rank !== LEAK ? 0.35 : 1} vectorEffect="non-scaling-stroke" className="transition-[opacity,stroke] duration-200" />
              ))
            )}
            <line x1={x(now)} x2={x(now)} y1="0" y2={H} stroke="var(--ink)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          </svg>
          {labels.map(({ rank, v, top }) => (
            <span
              key={rank}
              className={cn("pointer-events-none absolute translate-x-2 -translate-y-1/2 text-sm leading-none whitespace-nowrap", rank === LEAK && found ? "font-semibold text-ink" : "text-ink-soft")}
              style={{ left: `${(now / last) * 100}%`, top: `${top}%` }}
            >
              {rank < 0 ? "Average" : `${rank}`}
              {found && rank === LEAK ? `: ${v.toFixed(1)}` : ""}
            </span>
          ))}
          <input
            type="range"
            min={0}
            max={last}
            value={now}
            onChange={(e) => setNow(Number(e.target.value))}
            aria-label="Position in the training run"
            aria-valuetext={`Sample ${now}. ${average ? `Average ${at(MEAN, now)} GB` : RANKS.map((r) => `GPU ${r.rank}: ${at(r.values, now)} GB`).join(", ")}`}
            className="scrub absolute inset-0 size-full cursor-ew-resize"
          />
        </div>
        <div className="mt-3 flex justify-between text-sm text-ink-soft"><span>Start of the run</span><span>Now</span></div>
      </div>
    </DemoFrame>
  );
}
