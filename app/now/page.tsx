import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Bookshelf } from "@/components/sections/bookshelf";
import { NOW } from "@/lib/now";
import { getProjectBySlug } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Now",
  description: "What I'm building, reading and learning at the moment.",
};

export default function NowPage() {
  const building = NOW.building.map((slug) => getProjectBySlug(slug)).filter((p) => p !== undefined);

  return (
    <div className="px-4 pt-32 pb-24 sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <h1 className="text-[clamp(3rem,8vw,6rem)] leading-[0.95] font-light tracking-[-0.035em]">Now</h1>
        <p className="mt-4 text-ink-faded">Updated {NOW.updated}</p>

        <section className="mt-16 grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl font-light sm:text-4xl">Building</h2>
          <ul className="divide-y divide-line">
            {building.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="group/link flex items-center justify-between gap-6 py-5">
                  <span>
                    <span className="block text-2xl font-display font-normal tracking-[-0.025em] group-hover/link:underline group-hover/link:decoration-signal group-hover/link:decoration-2 group-hover/link:underline-offset-4">{p.title}</span>
                    <span className="mt-1 block text-ink-soft">{p.subtitle}</span>
                  </span>
                  <ArrowRight className="nudge-right size-6 shrink-0 text-accent" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-24">
          <h2 className="mb-6 text-3xl font-light sm:text-4xl">Reading and studying</h2>
          <Bookshelf />
        </section>

        <section className="mt-24 grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl font-light sm:text-4xl">Away from the keyboard</h2>
          <ul className="space-y-2 text-xl">
            {NOW.offline.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
