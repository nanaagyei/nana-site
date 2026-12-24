"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandMenu, type CommandEntry } from "@/components/layout/command-menu";
import { TextMorph } from "@/components/motion/text-morph";
import { ThemeToggle } from "@/components/theme-toggle";
import { openContact } from "@/lib/contact-event";
import { getChapter, onChapter } from "@/lib/day";
import { SECTIONS, sectionOf } from "@/lib/sections";
import { cn } from "@/lib/utils";

/**
 * One piece of navigation in three shapes. At the top of the homepage it is loose words on the sky.
 * Scrolled, it gathers into a small island that names the hour. Opened, the island grows into a stack of sheets.
 */
export function Nav({ entries }: { entries: CommandEntry[] }) {
  const pathname = usePathname();
  const [top, setTop] = useState(true);
  const [open, setOpen] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);
  const chapter = useSyncExternalStore(onChapter, getChapter, () => "");
  const island = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setTop(window.scrollY < window.innerHeight * 0.3);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const resize = new ResizeObserver(() => setPanelHeight(el.offsetHeight));
    resize.observe(el);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const loose = pathname === "/" && top && !open;
  const section = sectionOf(pathname);
  const here = pathname === "/" ? chapter : (section?.label ?? "");
  const height = open ? 56 + panelHeight : 56;
  const sheet = "absolute inset-x-0 top-0 rounded-[1.25rem] transition-[height,transform,opacity] ease-out-expo motion-reduce:transition-none";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2 pt-2 [view-transition-name:site-nav] sm:pt-3">
      {/* Pressing anywhere else puts the menu away, without also pressing what is under it. */}
      <div aria-hidden="true" onClick={() => setOpen(false)} className={cn("fixed inset-0 bg-[#0b0a09]/35 transition-opacity duration-300", open ? "pointer-events-auto" : "opacity-0")} />
      <nav
        ref={island}
        aria-label="Main navigation"
        className={cn(
          "pointer-events-auto relative h-14 transition-[width,color] duration-500 ease-out-expo motion-reduce:transition-none",
          loose ? "w-full text-ink" : "w-[min(24rem,100%)] text-[#f3efe9]",
        )}
      >
        {/* Two more sheets lie under the island and fan out when it opens. */}
        <span aria-hidden="true" className={cn(sheet, "bg-[#ffd9bf] duration-500", open ? "translate-y-5 rotate-[2.2deg] delay-75" : "opacity-0")} style={{ height }} />
        <span aria-hidden="true" className={cn(sheet, "bg-[#ff5a1f] duration-500", open ? "translate-y-2.5 rotate-[-1.4deg] delay-30" : "opacity-0")} style={{ height }} />
        <span aria-hidden="true" className={cn(sheet, "bg-[#161615] duration-400", loose ? "opacity-0" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]")} style={{ height }} />

        <div className="relative flex h-14 items-center justify-between pr-1.5 pl-3">
          <Link href="/" className="group flex min-h-11 items-center gap-2 font-display text-[1.75rem] leading-none font-light tracking-[-0.055em]" aria-label="nana, home">
            <svg viewBox="0 0 32 32" className="mark size-7 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-[-40deg]" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M16 3c8 0 13 5 13 12s-5 14-13 14S3 23 3 16 8 3 16 3Z" />
              <path d="M17 9c5 0 7 3 7 7s-3 8-8 8-8-4-8-8 4-7 9-7Z" />
              <circle data-mark-dot cx="17" cy="16.5" r="3" fill="#ff5a1f" stroke="none" />
            </svg>
            <span data-wordmark className="relative -top-0.5">nana</span>
          </Link>

          <span aria-hidden="true" className={cn("absolute left-1/2 -translate-x-1/2 text-sm text-[#cfc8be] transition-opacity duration-300", loose && "opacity-0")}>
            {here ? <TextMorph>{here}</TextMorph> : null}
          </span>

          <div className="flex items-center">
            <ul inert={!loose} className={cn("mr-3 flex gap-6 transition-opacity duration-200 max-md:hidden", !loose && "absolute opacity-0")}>
              {SECTIONS.map((i) => <li key={i.label}><Link href={i.href} className="choice flex items-center text-ink!">{i.label}</Link></li>)}
              <li><button type="button" onClick={openContact} className="choice text-ink!">Contact</button></li>
            </ul>
            <div className={cn("nav-tools flex", loose ? "" : "on-island")}>
              <CommandMenu entries={entries} onField />
              <ThemeToggle />
              <button
                ref={button}
                type="button"
                onClick={() => setOpen(!open)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="site-menu"
                className={cn("flex size-11 cursor-pointer items-center justify-center rounded-xl", loose && "md:hidden")}
              >
                <span className="relative block h-3 w-5" aria-hidden="true">
                  <span className={cn("absolute inset-x-0 top-0 h-0.5 rounded bg-current transition-transform duration-300 ease-out-expo", open && "translate-y-[5px] rotate-45")} />
                  <span className={cn("absolute inset-x-0 bottom-0 h-0.5 rounded bg-current transition-transform duration-300 ease-out-expo", open && "-translate-y-[5px] -rotate-45")} />
                </span>
              </button>
            </div>
          </div>
        </div>

        <div
          id="site-menu"
          inert={!open}
          className="relative overflow-hidden rounded-b-[1.25rem] transition-[height] duration-400 ease-out-expo motion-reduce:transition-none"
          style={{ height: open ? panelHeight : 0 }}
        >
          <div ref={panel} className="px-4 pt-3 pb-5">
            <ul>
              {[...SECTIONS, { label: "Write to me", href: "" }].map((item, i) => (
                <li
                  key={item.label}
                  style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
                  className={cn("transition-[opacity,transform] ease-out-expo motion-reduce:transition-none", open ? "duration-400" : "translate-y-4 opacity-0 duration-100")}
                >
                  {item.href ? (
                    <Link href={item.href} onClick={() => setOpen(false)} aria-current={section === item ? "page" : undefined} className="menu-link">{item.label}</Link>
                  ) : (
                    <button type="button" onClick={() => { setOpen(false); openContact(); }} className="menu-link">{item.label}</button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
