"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Drift } from "@/components/day/drift";
import { ProjectPicture } from "@/components/day/project-picture";
import { useSheet, type SheetProject } from "@/components/day/sheet";
import { cn } from "@/lib/utils";

/** The night's work: panels typed in starlight. The one in focus widens and turns into the real thing; pressing it opens the project, running. */
export function ByNight({ projects }: { projects: SheetProject[] }) {
  const [active, setActive] = useState(projects[0]?.slug);
  const list = useRef<HTMLUListElement>(null);
  const { open } = useSheet();

  // Without a pointer, the panel nearest the middle of the screen is the one in focus.
  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(min-width: 1024px)").matches) return;
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.slug); }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    [...el.children].forEach((c) => seen.observe(c));
    return () => seen.disconnect();
  }, []);

  return (
    <section id="work" data-chapter="By night" className="relative px-4 pt-[14svh] pb-[16svh] sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className="max-w-[12ch] font-display text-[clamp(3.4rem,10vw,9.5rem)] leading-[0.95] font-light tracking-[-0.045em]">By night, I build tools.</h2>
        <Link href="/projects" className="group/link inline-flex min-h-11 items-center gap-2 text-lg font-medium link">
          All projects <ArrowRight className="nudge-right size-5" aria-hidden />
        </Link>
      </div>
      <ul ref={list} className="mt-12 flex gap-2 max-lg:flex-col lg:h-[min(72svh,40rem)]">
        {projects.map((p, i) => {
          const on = active === p.slug;
          return (
            <li
              key={p.slug}
              data-slug={p.slug}
              className={cn("min-w-0 transition-[flex-grow] duration-500 ease-out-expo max-lg:h-[24.5rem] lg:basis-0", on ? "lg:grow-[4]" : "lg:grow")}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(p.slug); }}
            >
              {/* The panels come up one behind the other. */}
              <Drift y={i * 7} className="size-full" inner="size-full">
              <button
                type="button"
                data-on={on || undefined}
                onFocus={() => setActive(p.slug)}
                onClick={(e) => open(p.slug, e.currentTarget)}
                className="panel relative block size-full cursor-pointer overflow-hidden rounded-2xl text-left"
              >
                {/* The words get a plain ground of their own, never the characters. */}
                <span className="absolute inset-x-0 top-0 bottom-50 overflow-hidden lg:bottom-40"><ProjectPicture src={p.cover!} bare /></span>
                <span className="absolute inset-x-0 bottom-0 h-50 bg-[#1b1917] lg:h-40" />
                <span className="absolute left-5 top-[calc(100%-11.4rem)] w-[34rem] max-w-[calc(100vw-4.5rem)] lg:top-[calc(100%-8.75rem)]">
                  <span className={cn("block w-max origin-top-left font-display text-[1.5rem] leading-tight font-normal tracking-[-0.02em] transition-transform duration-500 ease-out-expo", on ? "lg:scale-[1.45]" : "")}>{p.title}</span>
                  <span className={cn("mt-2 block leading-snug text-ink-soft transition-opacity duration-200 lg:mt-5", on ? "opacity-100 delay-150" : "lg:absolute lg:opacity-0")}>{p.summary}</span>
                </span>
              </button>
              </Drift>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
