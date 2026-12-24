"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { Bookshelf as Shelf } from "@/components/motion/bookshelf";
import { MuteToggle } from "@/components/motion/mute-toggle";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { EASE_OUT } from "@/lib/ease";
import { useNarrow } from "@/lib/hooks/use-narrow";
import { BOOKS, coverFor, type ShelfGroup } from "@/lib/now";

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "reading", label: "Reading" },
  { id: "studying", label: "Studying" },
  { id: "finished", label: "Finished" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

const NOTE: Record<ShelfGroup, string> = {
  reading: "Reading now",
  studying: "Studying",
  finished: "Finished",
};

/**
 * One plank of books. They lean when the page is scrolled hard and settle upright.
 * After dark a reading lamp follows the open book; the shelf without it stays dim.
 */
function Row({ open, children }: { open: string | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const push = useTransform(useVelocity(scrollY), [-2600, 0, 2600], [6, 0, -6]);
  const lean = useSpring(push, { stiffness: 170, damping: 13, mass: 0.6 });
  const lamp = useSpring(0, { stiffness: 120, damping: 22 });

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    let frame = 0;
    const aim = (until: number) => {
      const book = row.querySelector('button[aria-pressed="true"]');
      row.dataset.lit = book ? "" : "off";
      if (book) {
        const box = book.getBoundingClientRect();
        const x = box.left + box.width / 2 - row.getBoundingClientRect().left;
        if (reduce || lamp.get() === 0) lamp.jump(x);
        else lamp.set(x);
      }
      if (performance.now() < until) frame = requestAnimationFrame(() => aim(until));
    };
    const start = () => {
      cancelAnimationFrame(frame);
      // Books are still sliding when one opens, so keep aiming until they stop.
      aim(performance.now() + 1100);
    };
    const off = lamp.on("change", (x) => row.style.setProperty("--lamp", `${x}px`));
    start();
    const resize = new ResizeObserver(start);
    resize.observe(row);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      off();
    };
  }, [open, lamp, reduce]);

  return (
    <div ref={ref} className="lamp-row relative mt-6">
      <motion.div className="lamp-books relative" style={reduce ? undefined : { skewX: lean, transformOrigin: "50% calc(100% - 2rem)" }}>
        {children}
      </motion.div>
      <div aria-hidden="true" className="lamp-plank -mt-7 h-3 rounded-full bg-line" />
    </div>
  );
}

export function Bookshelf() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>("ai-engineering");
  const [muted, setMuted] = useState(true);
  const reduce = useReducedMotion();

  const books = useMemo(
    () =>
      BOOKS.filter((b) => filter === "all" || b.group === filter).map((b) => ({
        id: b.id,
        title: b.title,
        author: b.author,
        spineAuthor: b.spineAuthor ?? b.author.split(" ").at(-1),
        color: b.color,
        thickness: b.thickness,
        coverImage: coverFor(b),
      })),
    [filter],
  );
  const book = BOOKS.find((b) => b.id === open);

  // A full shelf squeezed onto a phone leaves spines too thin to tap, so it becomes two.
  const narrow = useNarrow();
  const half = Math.ceil(books.length / 2);
  const shelves = narrow && books.length > 7 ? [books.slice(0, half), books.slice(half)] : [books];

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <Tabs
          variant="underline"
          value={filter}
          onValueChange={(next: Filter) => {
            setFilter(next);
            const first = BOOKS.find((b) => next === "all" || b.group === next);
            const stays = BOOKS.find((b) => b.id === open && (next === "all" || b.group === next));
            setOpen(stays?.id ?? first?.id ?? null);
          }}
          className="min-w-0"
        >
          <TabsList aria-label="Filter books">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.id} value={f.id}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <MuteToggle
          muted={muted}
          onMutedChange={setMuted}
          labels={{ mute: "Mute shelf sounds" }}
          className="size-11 shrink-0"
        />
      </div>

      {shelves.map((row, i) => (
        <Row key={`${i}-${row.length}`} open={open}>
          <Shelf books={row} value={open} onValueChange={setOpen} height={340} coverRatio={0.72} sound={!muted} labels={{ label: i ? "More books" : "Books" }} />
        </Row>
      ))}

      <div className="mt-6 min-h-20 text-center" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={book?.id ?? "none"}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            {book ? (
              <>
                <a
                  href={book.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link inline-flex min-h-11 items-center gap-1.5 text-xl font-medium text-ink hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4"
                >
                  <span>{book.title}</span>
                  <ArrowUpRight className="nudge-up size-5 shrink-0" aria-hidden />
                </a>
                <p className="text-sm text-ink-soft">
                  {book.author}. {NOTE[book.group]}
                  {book.studying ? `: ${book.studying}` : ""}.
                </p>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
