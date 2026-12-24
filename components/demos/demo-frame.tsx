import type { ReactNode } from "react";

/** The shared panel every project demo sits in: prompt on the left, the working thing on the right, an honest note below. */
export function DemoFrame({ title, hint, controls, children, note }: { title: string; hint: ReactNode; controls: ReactNode; children: ReactNode; note: string }) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-sunk">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="flex flex-col px-4 py-7 sm:px-7">
          <p className="max-w-[22ch] text-2xl leading-[1.12] font-light tracking-[-0.025em] text-balance sm:text-[2.25rem]">{title}</p>
          <div className="mt-3 min-h-[4.5rem] max-w-[42ch] text-ink-soft" aria-live="polite">{hint}</div>
          <div className="mt-6 lg:mt-auto lg:pt-6">{controls}</div>
        </div>
        <div className="min-w-0 border-line px-4 py-7 max-lg:border-t sm:px-7 lg:border-l">{children}</div>
      </div>
      <p className="border-t border-line px-4 py-3 text-sm text-ink-soft sm:px-7">{note}</p>
    </div>
  );
}
