"use client";

import { useEffect, useRef, useSyncExternalStore, ViewTransition } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ProjectPicture } from "@/components/day/project-picture";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

type Item = { slug: string; title: string; summary: string; field: string; cover: string | null };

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

  // Each picture arrives as characters and turns into the real thing once it is properly on screen.
  const list = useRef<HTMLUListElement>(null);
  const names = pictured.map((p) => p.slug).join();
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.setAttribute("data-on", ""); }), { rootMargin: "-30% 0px -30% 0px" });
    el.querySelectorAll(".panel").forEach((c) => seen.observe(c));
    return () => seen.disconnect();
  }, [names]);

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
      <ul ref={list} className="mt-10 grid gap-x-3 gap-y-14 md:grid-cols-12">
        <AnimatePresence mode="popLayout" initial={false}>
          {pictured.map((p, i) => (
            <motion.li
              key={p.slug}
              layout={reduce ? false : "position"}
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ layout: SPRING_LAYOUT, duration: 0.3, ease: EASE_OUT }}
              className={i === 0 ? "md:col-span-12" : [7, 5, 5, 7][(i - 1) % 4] === 7 ? "md:col-span-7" : "md:col-span-5"}
            >
              <Link href={`/projects/${p.slug}`} className="group block">
                {/* The name sits under the picture: most of the pictures have words of their own. */}
                <span className={cn("panel relative block h-60 overflow-hidden rounded-2xl", i === 0 ? "md:h-[min(68svh,38rem)]" : "md:h-[24rem]")}>
                  <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
                    <span className="absolute inset-0 block"><ProjectPicture src={p.cover!} bare /></span>
                  </ViewTransition>
                </span>
                <h2 className={cn("mt-5 font-display leading-none font-light tracking-[-0.04em] decoration-signal decoration-2 underline-offset-8 group-hover:underline", i === 0 ? "text-[clamp(3.2rem,8vw,7rem)]" : "text-[2.75rem]")}>{p.title}</h2>
                <span className="mt-3 block max-w-[48ch] leading-snug text-ink-soft">{p.summary}</span>
              </Link>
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
