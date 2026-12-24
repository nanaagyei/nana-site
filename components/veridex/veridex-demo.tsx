"use client";

import { useMemo, useState } from "react";
import { Check, FileText, RotateCcw, X } from "lucide-react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { checkCitations, PASSAGES, QUESTIONS, retrieve, TOP_K, topHits } from "@/lib/veridex-demo";

const STEPS = ["Ask", "Retrieve", "Answer", "Verify"] as const;
const NEXT = ["Retrieve evidence", "Write the answer", "Check the citations"] as const;

const EXPLAIN = [
  "Six passages from the sample corpus. Which ones matter?",
  `Every passage is scored against the question. The best matches, up to ${TOP_K}, go to the model.`,
  "The answer is written from those passages and names each one it used.",
  "Each citation must point to a passage that was really retrieved.",
] as const;

export function VeridexDemo() {
  const [qi, setQi] = useState(0);
  const [step, setStep] = useState(0);
  const [planted, setPlanted] = useState(false);
  const reduce = useReducedMotion();

  const q = QUESTIONS[qi]!;
  const hits = useMemo(() => retrieve(q.question), [q]);
  const top = topHits(hits);
  const kept = new Set(top.map((h) => h.passage.id));
  const best = hits[0]!.score || 1;
  const rows = step === 0 ? PASSAGES.map((passage) => ({ passage, score: 0 })) : hits;
  const citations = checkCitations(planted ? [q.cites, q.planted] : [q.cites], top);
  const fake = citations.some((c) => !c.valid);
  const sourceOf = (id: string) => PASSAGES.find((p) => p.id === id)!.source;

  return (
    <div className="overflow-hidden rounded-md border border-line bg-sunk">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-3 sm:px-7">
        <div className="flex flex-wrap gap-x-6" role="group" aria-label="Choose a question">
          {QUESTIONS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === qi}
              onClick={() => {
                setQi(i);
                setStep(0);
                setPlanted(false);
              }}
              className="choice"
            >
              {item.short}
            </button>
          ))}
        </div>
        <ol className="flex gap-4 text-sm font-medium" aria-label="Steps">
          {STEPS.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "relative min-h-11 transition-colors duration-200 hover:text-ink",
                  i <= step ? "text-ink" : "text-ink-faded",
                )}
              >
                {name}
                {i === step ? (
                  <motion.span
                    layoutId="veridex-step"
                    transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                    className="absolute inset-x-0 bottom-1.5 h-[3px] rounded-full bg-signal"
                  />
                ) : null}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex flex-col px-4 py-7 sm:px-7 lg:min-h-[31rem]">
          <p className="text-xl leading-snug font-medium text-balance text-ink sm:text-2xl lg:text-[2.25rem] lg:leading-[1.12] lg:tracking-[-0.025em]">{q.question}</p>
          <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
            {EXPLAIN[step]}
          </p>

          {step >= 2 ? (
            <motion.div
              key={q.id}
              initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="mt-6 rounded-md bg-ground p-5"
            >
              <p className="leading-relaxed text-ink">{q.answer}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Citations">
                {citations.map((c) => {
                  const checked = step === 3;
                  return (
                    <motion.li
                      key={c.id}
                      initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                      animate={
                        checked && !c.valid && !reduce
                          ? { opacity: 1, scale: 1, x: [0, -6, 6, -4, 4, 0] }
                          : { opacity: 1, scale: 1, x: 0 }
                      }
                      transition={{ duration: 0.4, ease: EASE_OUT }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded border px-3 py-1 text-sm font-medium",
                        !checked && "border-line text-ink-soft",
                        checked && c.valid && "border-accent bg-accent text-on-accent",
                        checked && !c.valid && "border-danger bg-danger text-ground",
                      )}
                    >
                      {checked ? (
                        c.valid ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />
                      ) : (
                        <FileText className="size-3.5" aria-hidden />
                      )}
                      {sourceOf(c.id)}
                      {checked ? <span className="sr-only">{c.valid ? ": real" : ": never retrieved"}</span> : null}
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          ) : null}

          {step === 3 ? (
            <p role="status" className={cn("mt-4 text-sm font-medium", fake ? "text-danger" : "text-accent")}>
              {fake
                ? `Caught it. ${sourceOf(q.planted)} was cited but never retrieved.`
                : "Every citation points to retrieved evidence."}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-7">
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="btn"
              >
                {NEXT[step as 0 | 1 | 2]}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  aria-pressed={planted}
                  onClick={() => setPlanted((p) => !p)}
                  className="btn"
                >
                  {planted ? "Remove the fake citation" : "Plant a fake citation"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setPlanted(false);
                  }}
                  className="btn btn-quiet"
                >
                  <RotateCcw className="size-4" aria-hidden />
                  <span>Start over</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-line px-4 py-6 sm:px-7 lg:border-t-0 lg:border-l">
          <ol className="space-y-2" aria-label={step === 0 ? "Passages" : "Passages, best match first"}>
            {rows.map(({ passage, score }) => {
              const used = step >= 1 && kept.has(passage.id);
              const cited = step >= 2 && passage.id === q.cites;
              return (
                <motion.li
                  key={passage.id}
                  layout={reduce ? false : "position"}
                  transition={SPRING_LAYOUT}
                  className={cn(
                    "rounded border px-4 py-3 transition-colors duration-300",
                    cited ? "border-accent bg-ground" : used ? "border-line bg-ground" : "border-transparent",
                  )}
                >
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span className={cn("truncate font-medium", used || step === 0 ? "text-ink" : "text-ink-faded")}>
                      {passage.source}
                    </span>
                    {step >= 1 ? (
                      <span className="flex shrink-0 items-center gap-2 text-ink-faded">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line" aria-hidden="true">
                          <motion.span
                            className={cn("block h-full origin-left rounded-full", used ? "bg-accent" : "bg-ink-faded")}
                            initial={reduce ? false : { scaleX: 0 }}
                            animate={{ scaleX: score / best }}
                            transition={{ duration: 0.6, ease: EASE_OUT }}
                          />
                        </span>
                        {score.toFixed(2)}
                      </span>
                    ) : null}
                  </div>
                  <p className={cn("mt-1 text-sm leading-snug", used || step === 0 ? "text-ink-soft" : "line-clamp-1 text-ink-faded")}>
                    {passage.text}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>

      <p className="border-t border-line px-4 py-3 text-xs text-ink-faded sm:px-7">
        An illustration that runs in your browser. Questions and reference answers are from Veridex&apos;s benchmark,
        passages from its sample corpus. Ranking is TF-IDF only, and no model is called.
      </p>
    </div>
  );
}
