import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Prints, type Laid } from "@/components/day/prints";
import { Sky } from "@/components/day/sky";
import { Bookshelf } from "@/components/sections/bookshelf";
import { NOW } from "@/lib/now";
import { PHOTOS, ROSES, SMALL_FLOWERS } from "@/lib/photos";
import { getProjectBySlug } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Now",
  description: "What I'm building, reading and learning at the moment.",
};

const wide = "w-[49vw] sm:w-[21rem]";
const tall = "w-[33vw] sm:w-[12rem]";
const small = "w-[38vw] sm:w-[14rem]";
const WALL: Laid[] = [
  { ...PHOTOS.coffeeShelves, turn: -4, className: wide },
  { ...PHOTOS.tennis, turn: 5, className: tall },
  { ...PHOTOS.jazz, turn: 2, className: wide },
  { ...ROSES[0]!, turn: -3, className: wide },
  { ...PHOTOS.stadium, turn: 3, className: wide },
  { ...SMALL_FLOWERS[0]!, turn: -7, className: small },
  { ...PHOTOS.austin, turn: -2, className: wide },
  { ...SMALL_FLOWERS[1]!, turn: 6, className: small },
];

export default function NowPage() {
  const building = NOW.building.map((slug) => getProjectBySlug(slug)).filter((p) => p !== undefined);

  return (
    <div className="day relative isolate px-4 pt-32 pb-28 sm:px-8">
      <Sky sun={false} />
      <i data-hour="1" className="absolute top-0" />
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
        <div>
          <h1 className="font-display text-[clamp(5.5rem,22vw,20rem)] leading-[0.8] font-light tracking-[-0.055em]">Now</h1>
          <p className="mt-8">Updated {NOW.updated}</p>
        </div>
        <ul className="text-xl leading-snug" aria-label="Away from the keyboard">
          {NOW.offline.map((o) => (
            <li key={o} className="py-1">{o}</li>
          ))}
        </ul>
      </div>
      <Prints label="Photos I have taken" photos={WALL} className="mt-14 lg:mx-auto lg:max-w-[74rem]" />
      <div className="mx-auto max-w-[1240px]">

        <section className="mt-16 grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl font-light sm:text-4xl">Building</h2>
          <ul className="divide-y divide-ink/20">
            {building.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="group/link flex items-center justify-between gap-6 py-5">
                  <span>
                    <span className="block text-2xl font-display font-normal tracking-[-0.025em] group-hover/link:underline group-hover/link:decoration-signal group-hover/link:decoration-2 group-hover/link:underline-offset-4">{p.title}</span>
                    <span className="mt-1 block">{p.subtitle}</span>
                  </span>
                  <ArrowRight className="nudge-right size-6 shrink-0 text-accent" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-24">
          <h2 className="mb-6 text-3xl font-light sm:text-4xl">On the shelf</h2>
          <Bookshelf />
        </section>
      </div>
    </div>
  );
}
