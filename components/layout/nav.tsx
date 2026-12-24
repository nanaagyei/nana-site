"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandMenu, type CommandEntry } from "@/components/layout/command-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Work", href: "/projects" },
  { label: "Writing", href: "/writing" },
  { label: "Now", href: "/now" },
  { label: "Contact", href: "/#connect" },
];

export function Nav({ entries }: { entries: CommandEntry[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const at = e.target as Node;
      if (!menuRef.current?.contains(at) && !buttonRef.current?.contains(at)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // At the top of the home page the bar sits on the pine field.
  const onField = pathname === "/" && !scrolled && !open;
  const current = (href: string) => (href !== "/#connect" && pathname.startsWith(href) ? "page" : undefined);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300 [view-transition-name:site-nav]",
        onField ? "text-on-field max-lg:bg-field" : "bg-ground text-ink",
        scrolled && !open && "shadow-[0_1px_0_var(--line)]",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1288px] items-center justify-between px-4 sm:px-6" aria-label="Main navigation">
        <Link href="/" className="group flex min-h-11 items-center gap-2 font-display text-[1.75rem] font-light tracking-[-0.035em]" aria-label="nana, home">
          <svg viewBox="0 0 32 32" className="size-7 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-[-40deg]" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M16 3c8 0 13 5 13 12s-5 14-13 14S3 23 3 16 8 3 16 3Z" />
            <path d="M17 9c5 0 7 3 7 7s-3 8-8 8-8-4-8-8 4-7 9-7Z" />
            <circle cx="17" cy="16.5" r="3" fill="var(--signal)" stroke="none" />
          </svg>
          <span className="relative -top-1">nana</span>
        </Link>

        <div className="flex items-center gap-1">
          <ul className={cn("mr-4 hidden gap-7 md:flex", onField && "on-field")}>
            {ITEMS.map((item) => (
              <li key={item.label}>
                <Link href={item.href} aria-current={current(item.href)} className="choice flex items-center">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <CommandMenu entries={entries} onField={onField} />
          <ThemeToggle />
          <button
            ref={buttonRef}
            type="button"
            className="flex size-11 items-center justify-center rounded-full md:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span className={cn("absolute inset-x-0 top-0 h-0.5 rounded bg-current transition-transform duration-300 ease-out-expo", open && "translate-y-[5px] rotate-45")} />
              <span className={cn("absolute inset-x-0 bottom-0 h-0.5 rounded bg-current transition-transform duration-300 ease-out-expo", open && "-translate-y-[5px] -rotate-45")} />
            </span>
          </button>
        </div>
      </nav>

      <div id="mobile-menu" ref={menuRef} hidden={!open} className="border-b border-line bg-ground px-4 pt-2 pb-8 md:hidden">
        <ul>
          {ITEMS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={current(item.href)}
                className="block py-2 font-display text-4xl font-light tracking-[-0.035em] aria-[current=page]:text-accent"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
