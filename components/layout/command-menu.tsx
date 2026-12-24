"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { FileText, Hammer, House, Mail, NotebookPen, Search, Timer } from "lucide-react";
import { openContact } from "@/lib/contact-event";
import { cn } from "@/lib/utils";

const CommandPalette = dynamic(() => import("@/components/motion/command-palette").then((m) => m.CommandPalette), { ssr: false });

export type CommandEntry = { id: string; label: string; href: string; group: "Projects" | "Writing"; keywords?: string[] };

export function CommandMenu({ entries, onField }: { entries: CommandEntry[]; onField: boolean }) {
  // The palette's code loads the first time it is opened; from then on it handles the shortcut itself.
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (loaded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loaded]);

  const items = useMemo(() => {
    const go = (href: string) => () => router.push(href);
    return [
      { id: "home", label: "Home", group: "Go to", icon: House, onSelect: go("/") },
      { id: "work", label: "All projects", group: "Go to", icon: Hammer, onSelect: go("/projects") },
      { id: "writing", label: "All writing", group: "Go to", icon: NotebookPen, onSelect: go("/writing") },
      { id: "now", label: "Now", group: "Go to", icon: Timer, onSelect: go("/now") },
      { id: "contact", label: "Send a message", group: "Go to", icon: Mail, keywords: ["contact", "email", "hire"], onSelect: openContact },
      ...entries.map((e) => ({
        id: e.id,
        label: e.label,
        group: e.group,
        keywords: e.keywords,
        icon: e.group === "Projects" ? Hammer : FileText,
        onSelect: go(e.href),
      })),
    ];
  }, [entries, router]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
        aria-label="Search the site"
        aria-keyshortcuts="Meta+K Control+K"
        className={cn(
          "flex size-11 items-center justify-center rounded-full transition-colors duration-200",
          onField ? "hover:bg-on-field/15" : "hover:bg-sunk",
        )}
      >
        <Search className="size-5" aria-hidden />
      </button>
      {loaded ? (
        <CommandPalette items={items} open={open} onOpenChange={setOpen} placeholder="Find a project or post" emptyMessage="Nothing by that name." />
      ) : null}
    </>
  );
}
