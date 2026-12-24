"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { NkwapaDemo } from "@/components/demos/nkwapa-demo";
import { RegexLensDemo } from "@/components/demos/regexlens-demo";
import { StormlogDemo } from "@/components/demos/stormlog-demo";
import { GitHubIcon } from "@/components/primitives/icons";
import { VeridexDemo } from "@/components/veridex/veridex-demo";
import { useFocusTrap } from "@/lib/hooks/use-focus-trap";
import { profile } from "@/lib/profile";
import { useScrollLock } from "@/lib/scroll-lock";
import { cn } from "@/lib/utils";

export type SheetProject = { slug: string; title: string; summary: string; cover?: string; /** Alt text, when the cover is a photograph rather than a screenshot. */ photo?: string; site?: string; github?: string };

const DEMOS: Record<string, ReactNode> = {
  veridex: <VeridexDemo />,
  stormlog: <StormlogDemo />,
  nkwapa: <NkwapaDemo />,
  regexlens: <RegexLensDemo />,
};
const link = "group/link inline-flex min-h-11 items-center gap-1.5 font-medium link";
const year = (d: string) => d.slice(0, 4);

const SheetContext = createContext<{ open: (id: string, from: HTMLElement) => void }>({ open: () => {} });
export const useSheet = () => useContext(SheetContext);

/** The pressed panel and the sheet share one name while the browser moves between them, so one grows into the other. */
function travel(update: () => void, from: HTMLElement | null, back: boolean) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || still || !from) {
    update();
    return;
  }
  const root = document.documentElement;
  root.dataset.sheet = back ? "back" : "";
  if (!back) from.style.viewTransitionName = "sheet";
  const move = document.startViewTransition(() => {
    from.style.viewTransitionName = back ? "sheet" : "";
    flushSync(update);
  });
  const finish = () => move.skipTransition();
  window.addEventListener("pointerdown", finish, { once: true });
  move.ready.catch(() => {}); // Skipped or refused: the sheet is open all the same.
  void move.finished.finally(() => {
    window.removeEventListener("pointerdown", finish);
    from.style.viewTransitionName = "";
    delete root.dataset.sheet;
  });
}

function History() {
  return (
    <>
      <h2 className="font-display text-4xl font-light tracking-[-0.04em] sm:text-[5rem] sm:leading-none">Where I&apos;ve worked</h2>
      <ul className="mt-12 max-w-[60rem]">
        {profile.experience.map((job) => (
          <li key={job.company} className="grid gap-x-10 gap-y-1 border-t border-line py-6 sm:grid-cols-[1fr_1.4fr]">
            <h3 className="text-2xl font-normal">{job.company}</h3>
            <div>
              <p className="font-medium">{job.role}, {job.end ? year(job.end) : `${year(job.start)} to now`}</p>
              <p className="text-ink-soft">{job.line}</p>
            </div>
          </li>
        ))}
        {profile.education.map((e) => (
          <li key={e.school} className="grid gap-x-10 gap-y-1 border-t border-line py-6 sm:grid-cols-[1fr_1.4fr]">
            <h3 className="text-2xl font-normal">{e.school}</h3>
            <p className="font-medium">{e.degree}, {e.year}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

function Project({ p }: { p: SheetProject }) {
  if (p.photo && p.cover) return (
    <div className="grid items-end gap-x-12 gap-y-8 md:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className="font-display text-4xl font-light tracking-[-0.04em] sm:text-[5rem] sm:leading-none">{p.title}</h2>
        <p className="mt-4 max-w-[44ch] text-lg leading-snug text-pretty text-ink-soft">{p.summary}</p>
      </div>
      <div className="relative aspect-square max-h-[74svh] w-full overflow-hidden rounded-2xl bg-sunk md:order-first">
        <Image src={p.cover} alt={p.photo} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-top" />
      </div>
    </div>
  );
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 pr-14">
        <div>
          <h2 className="font-display text-4xl font-light tracking-[-0.04em] sm:text-[5rem] sm:leading-none">{p.title}</h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-snug text-ink-soft">{p.summary}</p>
        </div>
        <div className="flex flex-wrap gap-x-6">
          <Link href={`/projects/${p.slug}`} className={link}>How it works <ArrowRight className="nudge-right size-4" aria-hidden /></Link>
          {p.site ? <a href={p.site} target="_blank" rel="noopener noreferrer" className={link}>Visit <ArrowUpRight className="nudge-up size-4" aria-hidden /></a> : null}
          {p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer" className={link}><GitHubIcon /> GitHub</a> : null}
        </div>
      </div>
      <div className="mt-8">
        {DEMOS[p.slug] ?? (p.cover ? (
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-2xl bg-sunk">
            <Image src={p.cover} alt={`${p.title} screenshot`} fill sizes="100vw" className="object-cover object-top" />
          </div>
        ) : null)}
      </div>
    </>
  );
}

export function SheetProvider({ projects, children }: { projects: SheetProject[]; children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const from = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const outside = useRef(false);
  const project = projects.find((p) => p.slug === id);

  const open = useCallback((next: string, el: HTMLElement) => {
    from.current = el;
    travel(() => setId(next), el, false);
  }, []);
  const close = useCallback(() => travel(() => setId(null), from.current, true), []);
  useFocusTrap(id !== null, panel, { onEscape: close });
  useScrollLock(id !== null);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <SheetContext value={value}>
      {children}
      {id ? (
        // Everything around the sheet closes it. The press has to start out there too, so selecting text up to the edge does not.
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0b0a09]/70 px-2 pt-16 sm:items-center sm:p-8"
          onPointerDown={(e) => { outside.current = e.target === e.currentTarget; }}
          onClick={(e) => { if (outside.current && e.target === e.currentTarget) close(); }}
        >
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={project?.title ?? "Where I've worked"}
            tabIndex={-1}
            className={cn("sheet relative flex max-h-full w-full max-w-[1360px] flex-col overflow-hidden rounded-t-3xl bg-ground text-ink outline-none sm:rounded-3xl", project && "dark")}
          >
            <button type="button" onClick={close} aria-label="Close" className="press absolute top-3 right-3 z-10 flex size-12 items-center justify-center rounded-2xl bg-ink text-ground sm:top-5 sm:right-5">
              <X className="size-5" aria-hidden />
            </button>
            <div className="overflow-y-auto overscroll-contain px-4 pt-20 pb-12 sm:px-10 sm:pt-12">{project ? <Project p={project} /> : <History />}</div>
          </div>
        </div>
      ) : null}
    </SheetContext>
  );
}
