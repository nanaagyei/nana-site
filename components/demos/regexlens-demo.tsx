"use client";

import { useMemo, useState, type ReactNode } from "react";
import { DemoFrame } from "@/components/demos/demo-frame";

const SAMPLES = [
  { id: "dates", label: "Dates", pattern: "(\\d{4})-(\\d{2})-(\\d{2})", text: "Trained on 2026-04-18, crashed on 2026-04-19,\nfixed by 2026-05-02." },
  { id: "emails", label: "Emails", pattern: "(\\w+)@(\\w+)\\.(com|org)", text: "Write to ama@example.com or kofi@example.org.\nNot to ama@example." },
  { id: "logs", label: "Log lines", pattern: "(WARN|ERROR) (.+)", text: "INFO  epoch 3 started\nWARN memory at 91%\nERROR out of memory on GPU 2" },
] as const;

export function RegexLensDemo() {
  const [sample, setSample] = useState<string>(SAMPLES[0].id);
  const [pattern, setPattern] = useState<string>(SAMPLES[0].pattern);
  const [text, setText] = useState<string>(SAMPLES[0].text);

  const { matches, error } = useMemo(() => {
    if (!pattern) return { matches: [], error: null };
    try {
      return { matches: [...text.matchAll(new RegExp(pattern, "g"))].filter((m) => m[0]), error: null };
    } catch {
      return { matches: [], error: "That pattern isn't finished yet. Check for an open bracket." };
    }
  }, [pattern, text]);

  const parts: ReactNode[] = [];
  let from = 0;
  matches.forEach((m, i) => {
    parts.push(text.slice(from, m.index));
    parts.push(<mark key={i} className="rounded-xs bg-signal text-on-signal">{m[0]}</mark>);
    from = m.index + m[0].length;
  });
  parts.push(text.slice(from));

  return (
    <DemoFrame
      title="Change the pattern. Watch what it catches."
      hint={error ?? (matches.length ? `${matches.length} ${matches.length === 1 ? "match" : "matches"}. Each bracketed group is listed under the text.` : "No matches. Loosen the pattern a little.")}
      note="This runs in your browser. RegexLens adds explanations and a library for patterns worth keeping."
      controls={
        <div className="flex flex-wrap gap-x-6" role="group" aria-label="Choose an example">
          {SAMPLES.map((s) => (
            <button key={s.id} type="button" className="choice" aria-pressed={sample === s.id} onClick={() => { setSample(s.id); setPattern(s.pattern); setText(s.text); }}>
              {s.label}
            </button>
          ))}
        </div>
      }
    >
      <label className="block text-sm text-ink-soft" htmlFor="rx-pattern">Pattern</label>
      <input id="rx-pattern" value={pattern} maxLength={80} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-invalid={!!error} onChange={(e) => setPattern(e.target.value)} className="mt-2 w-full rounded-md border border-line bg-ground px-4 py-3 font-mono text-base outline-none focus-visible:border-ink sm:text-lg" />
      <p className="mt-6 text-sm text-ink-soft">Text</p>
      <pre className="mt-2 min-h-28 rounded-md border border-line bg-ground px-4 py-3 font-mono text-base leading-relaxed whitespace-pre-wrap">{parts}</pre>
      <div className="mt-6 min-h-32 overflow-x-auto">
        {matches.length ? (
          <table className="w-full text-left text-sm">
            <thead className="text-ink-soft">
              <tr><th className="pr-4 pb-2 font-normal">Match</th>{matches[0]!.slice(1).map((_, i) => <th key={i} className="pr-4 pb-2 font-normal">Group {i + 1}</th>)}</tr>
            </thead>
            <tbody className="font-mono">
              {matches.slice(0, 4).map((m, i) => (
                <tr key={i} className="border-t border-line">{m.map((g, j) => <td key={j} className="py-2 pr-4 whitespace-nowrap">{g ?? "none"}</td>)}</tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </DemoFrame>
  );
}
