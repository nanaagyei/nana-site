"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

type Item = { slug: string; title: string; summary: string; field: string; cover: ReactNode | null };

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "ai-systems", label: "AI Systems" },
  { id: "machine-learning", label: "Machine Learning" },
  { id: "software", label: "Software Engineering" },
];

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function ProjectIndex({ projects }: { projects: Item[] }) {
  // The field lives in the address, so other pages can link to a filtered list.
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const filter = FILTERS.some((f) => f.id === hash) ? hash : "all";
  const setFilter = (id: string) => {
    window.history.replaceState(window.history.state, "", `#${id}`);
    window.dispatchEvent(new Event("hashchange"));
  };
  const reduce = useReducedMotion();
  const shown = projects.filter((p) => filter === "all" || p.field === filter);
  const pictured = shown.filter((p) => p.cover);
  const plain = shown.filter((p) => !p.cover);

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-x-8" role="group" aria-label="Filter by field">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className="choice text-lg"
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {shown.length} projects
      </p>
      <ul className="mt-12 grid gap-x-10 gap-y-16 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {pictured.map((p, i) => (
            <motion.li
              key={p.slug}
              layout={reduce ? false : "position"}
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ layout: SPRING_LAYOUT, duration: 0.3, ease: EASE_OUT }}
              className={cn("group relative", filter === "all" && i === 0 && "md:col-span-2 md:grid md:grid-cols-[1.5fr_1fr] md:items-center md:gap-12")}
            >
              <div className="overflow-hidden rounded-md">
                <div className="transition-transform duration-400 ease-out-expo motion-safe:group-hover:scale-[1.03]">{p.cover}</div>
              </div>
              <div>
                <h2 className="mt-5 text-3xl font-light tracking-[-0.025em]">
                  <Link href={`/projects/${p.slug}`} className="group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4 after:absolute after:inset-0">
                    {p.title}
                  </Link>
                </h2>
                <p className="mt-2 max-w-[48ch] text-ink-soft">{p.summary}</p>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {plain.length > 0 ? (
        <ul className="mt-16 divide-y divide-line border-t border-line">
          {plain.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                className="group/link grid items-center gap-x-10 gap-y-1 py-6 md:grid-cols-[1fr_1.4fr_auto]"
              >
                <h2 className="text-2xl font-normal tracking-[-0.025em] group-hover/link:underline group-hover/link:decoration-signal group-hover/link:decoration-2 group-hover/link:underline-offset-4">{p.title}</h2>
                <p className="max-w-[56ch] text-ink-soft">{p.summary}</p>
                <ArrowRight className="nudge-right size-6 text-accent max-md:hidden" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
